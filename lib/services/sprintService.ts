import { db } from "@/lib/firebase";
import { BacklogTask } from "@/lib/types/backlogTask";
import { Sprint } from "@/lib/types/sprint";
import { UserStory } from "@/lib/types/userStory";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { getSprintReport, snapshotStory } from "../utils/sprintHistory";
import { logger } from "../utils/logger";

const sprintCollection = collection(db, "sprints");

// Validation des entrées de sprint
//  Vérifier que le titre du sprint est valide et que les dates sont correctes
export const validateSprintInput = (
  data: Partial<Sprint>,
  { requireTitle = true }: { requireTitle?: boolean } = {}
) => {
  if (
    (requireTitle || data.title !== undefined) &&
    (!data.title || data.title.trim().length < 3)
  ) {
    throw new Error(
      "Sprint title is required and must be at least 3 characters long."
    );
  }
  if (data.startDate !== undefined && data.endDate !== undefined) {
    const start =
      data.startDate instanceof Date ? data.startDate : data.startDate.toDate();
    const end =
      data.endDate instanceof Date ? data.endDate : data.endDate.toDate();
    if (start > end) {
      throw new Error("Start date must be before end date.");
    }
  }
};

//  Créer un sprint
export const createSprint = async (
  data: Omit<Sprint, "id" | "progress" | "status">
) => {
  validateSprintInput(data);
  const docRef = await addDoc(sprintCollection, {
    ...data,
    progress: 0,
    status: "planned",
    startDate:
      data.startDate instanceof Date
        ? Timestamp.fromDate(data.startDate)
        : data.startDate,
    endDate:
      data.endDate instanceof Date
        ? Timestamp.fromDate(data.endDate)
        : data.endDate,
  });
  return docRef.id;
};

//  Récupérer tous les sprints
export const getAllSprints = async (): Promise<Sprint[]> => {
  const snapshot = await getDocs(sprintCollection);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Sprint, "id">),
    startDate: doc.data().startDate.toDate(),
    endDate: doc.data().endDate.toDate(),
  }));
};

//  Récupérer un sprint par ID
export const getSprintById = async (id: string): Promise<Sprint | null> => {
  const docRef = doc(sprintCollection, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return {
      id,
      ...(docSnap.data() as Omit<Sprint, "id">),
      startDate: docSnap.data().startDate.toDate(),
      endDate: docSnap.data().endDate.toDate(),
    };
  }
  return null;
};

//  Mettre à jour un sprint
export const updateSprint = async (
  id: string,
  data: Partial<Omit<Sprint, "id">>
) => {
  validateSprintInput(data, { requireTitle: false }); // titre optionnel
  const docRef = doc(sprintCollection, id);
  await updateDoc(docRef, {
    ...data,
    ...(data.startDate && {
      startDate:
        data.startDate instanceof Date
          ? Timestamp.fromDate(data.startDate)
          : data.startDate,
    }),
    ...(data.endDate && {
      endDate:
        data.endDate instanceof Date
          ? Timestamp.fromDate(data.endDate)
          : data.endDate,
    }),
  });
};

// Figer les résultats avant de détacher les stories incomplètes.
// Une nouvelle tentative de la transaction relit le sprint et ses affectations.
export const closeSprint = async (
  sprintId: string,
  options: {
    shouldHandleIncompleteUserStories?: boolean;
    shouldHandleIncompleteTasks?: boolean;
    userStories?: UserStory[];
    tasks?: BacklogTask[];
    retrospectiveCompleted?: boolean;
  } = {}
) => {
  const sprintRef = doc(sprintCollection, sprintId);
  return runTransaction(db, async (transaction) => {
    const sprint = (await transaction.get(sprintRef)).data() as
      Sprint | undefined;
    if (!sprint || sprint.status === "done")
      throw new Error("Sprint absent ou déjà clôturé");

    const ids = new Set(sprint.userStoryIds ?? []);
    for (const story of options.userStories ?? []) {
      if (story.sprintId === sprintId) ids.add(story.id);
    }
    const refs = Array.from(ids, (id) => doc(db, "user_stories", id));
    const stories = await Promise.all(
      refs.map(
        async (ref) =>
          (await transaction.get(ref)).data() as UserStory | undefined
      )
    );
    const move = options.shouldHandleIncompleteUserStories ?? false;
    const closureStories = await Promise.all(
      refs.map(async (ref, index) => {
        const story = stories[index];
        const other = story?.sprintId;
        const destination =
          other && other !== sprintId
            ? (await transaction.get(doc(sprintCollection, other))).data()
                ?.title
            : undefined;
        return snapshotStory(sprintId, ref.id, story, destination, move);
      })
    );
    const userStoryIds = Array.from(ids);
    const report = getSprintReport({ userStoryIds, closureStories });
    const linked = new Set(
      closureStories
        .filter(
          (item) =>
            item.outcome === "delivered" || item.outcome === "incomplete"
        )
        .map((item) => item.id)
    );
    const tasks = options.shouldHandleIncompleteTasks
      ? (options.tasks ?? []).filter(
          (task) => task.id && task.userStoryIds?.some((id) => linked.has(id))
        )
      : [];
    let moved = 0;
    closureStories.forEach((item, index) => {
      if (
        move &&
        item.outcome === "incomplete" &&
        stories[index]?.sprintId !== null
      ) {
        transaction.update(refs[index], { sprintId: null, badge: null });
        moved++;
      }
    });
    for (const task of tasks) {
      transaction.update(doc(db, "backlog_tasks", task.id!), { badge: null });
    }
    transaction.update(sprintRef, {
      status: "done",
      isActive: false,
      closedAt: Timestamp.now(),
      progress: 100,
      userStoryIds,
      closureStories,
      velocity: report.delivered,
      ...(options.retrospectiveCompleted && { hasRetrospective: true }),
    });
    return {
      moved,
      completed: closureStories.filter((item) => item.outcome === "delivered")
        .length,
      tasksMoved: tasks.length,
      tasksCompleted: tasks.filter((task) => task.status === "done").length,
    };
  });
};

//  Migration : Clôturer automatiquement les sprints dont la date de fin est dépassée
export const migrateExpiredSprints = async (
  includeUserStories = true,
  includeTasks = true
) => {
  const sprints = await getAllSprints();
  const now = new Date();
  const results: Array<{
    sprintTitle: string;
    moved: number;
    completed: number;
    tasksMoved: number;
    tasksCompleted: number;
  }> = [];

  // Récupérer toutes les User Stories si nécessaire
  let userStories: UserStory[] = [];
  if (includeUserStories) {
    const userStoriesSnapshot = await getDocs(collection(db, "user_stories"));
    userStories = userStoriesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserStory[];
  }

  // Récupérer toutes les Tasks si nécessaire
  let tasks: BacklogTask[] = [];
  if (includeTasks) {
    const tasksSnapshot = await getDocs(collection(db, "backlog_tasks"));
    tasks = tasksSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as BacklogTask[];
  }

  for (const sprint of sprints) {
    const endDate =
      sprint.endDate instanceof Date ? sprint.endDate : sprint.endDate.toDate();

    // Si le sprint n'est pas terminé mais que sa date de fin est dépassée
    if (sprint.status !== "done" && endDate < now) {
      logger.info(
        `🔄 Clôture automatique du ${
          sprint.title
        } (fin: ${endDate.toLocaleDateString()})`
      );

      const summary = await closeSprint(sprint.id, {
        userStories,
        tasks,
        shouldHandleIncompleteUserStories: includeUserStories,
        shouldHandleIncompleteTasks: includeTasks,
      });
      results.push({ sprintTitle: sprint.title, ...summary });
    }
  }

  if (results.length > 0) {
    logger.info(`✅ ${results.length} sprint(s) clôturé(s) automatiquement`);
    results.forEach((result) => {
      logger.info(
        `  📊 ${result.sprintTitle}: ${result.completed} US terminées, ${result.moved} US reportées au backlog`
      );
      logger.info(
        `     🎯 ${result.tasksCompleted} tâches terminées, ${result.tasksMoved} tâches reportées au backlog`
      );
    });
  } else {
    logger.info("ℹ️ Aucun sprint à clôturer automatiquement");
  }

  return results;
};

//  Supprimer un sprint + nettoyer les user stories liées
export const deleteSprint = async (sprintId: string) => {
  const sprintRef = doc(db, "sprints", sprintId);
  const sprintSnap = await getDoc(sprintRef);

  if (!sprintSnap.exists()) {
    throw new Error("Sprint introuvable");
  }

  const sprintData = sprintSnap.data();
  if (sprintData.userStoryIds && sprintData.userStoryIds.length > 0) {
    throw new Error(
      "Impossible de supprimer un sprint avec des user stories liées."
    );
  }

  await deleteDoc(sprintRef);
};

//  Récupérer les tâches d'un sprint spécifique (pour vue historique)
export const getSprintTasks = async (
  sprintId: string,
  userStories: UserStory[]
): Promise<BacklogTask[]> => {
  try {
    // Récupérer toutes les tasks
    const tasksSnapshot = await getDocs(collection(db, "backlog_tasks"));
    const allTasks = tasksSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as BacklogTask[];

    // Trouver les User Stories du sprint
    const sprintUserStoryIds = userStories
      .filter((story) => story.sprintId === sprintId)
      .map((story) => story.id);

    // Filtrer les tasks liées aux User Stories du sprint
    const sprintTasks = allTasks.filter((task) =>
      task.userStoryIds?.some((usId) => sprintUserStoryIds.includes(usId))
    );

    return sprintTasks;
  } catch (error) {
    logger.error("Erreur lors de la récupération des tâches du sprint:", error);
    return [];
  }
};

//  Synchroniser les User Stories avec les sprints (réparer les incohérences)
export const syncSprintUserStories = async (): Promise<{ synced: number }> => {
  try {
    logger.info("🔄 Synchronisation des User Stories avec les sprints...");

    // Récupérer tous les sprints et User Stories
    const sprints = await getAllSprints();
    const userStoriesSnapshot = await getDocs(collection(db, "user_stories"));
    const userStories = userStoriesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserStory[];

    let syncedCount = 0;

    for (const sprint of sprints) {
      if (sprint.status === "done") continue;
      try {
        logger.info(`🔍 Synchronisation du sprint: ${sprint.title}`);

        // Trouver les User Stories qui ont ce sprint comme sprintId
        const storiesWithThisSprintId = userStories
          .filter((story) => story.sprintId === sprint.id)
          .map((story) => story.id);

        // Comparer avec les userStoryIds stockés dans le sprint
        const currentUserStoryIds = sprint.userStoryIds || [];

        // Vérifier s'il y a une différence
        const needsSync =
          storiesWithThisSprintId.length !== currentUserStoryIds.length ||
          !storiesWithThisSprintId.every((id) =>
            currentUserStoryIds.includes(id)
          );

        if (needsSync) {
          logger.info(
            `  ⚠️ Sprint "${sprint.title}" nécessite une synchronisation`
          );
          logger.info(`     Actuel: [${currentUserStoryIds.join(", ")}]`);
          logger.info(`     Correct: [${storiesWithThisSprintId.join(", ")}]`);

          // Mettre à jour le sprint avec les bonnes userStoryIds
          // En conservant toutes les propriétés existantes pour respecter les règles Firebase
          const sprintRef = doc(collection(db, "sprints"), sprint.id);
          await updateDoc(sprintRef, {
            userStoryIds: storiesWithThisSprintId,
            // Conserver la date de modification
            updatedAt: Timestamp.now(),
          });

          logger.info(`  ✅ Sprint "${sprint.title}" synchronisé`);
          syncedCount++;
        } else {
          logger.info(`  ✅ Sprint "${sprint.title}" déjà synchronisé`);
        }
      } catch (sprintError) {
        logger.error(
          `❌ Erreur lors de la synchronisation du sprint ${sprint.title}:`,
          sprintError
        );
        // Continuer avec les autres sprints même si un échoue
      }
    }

    logger.info(
      `✅ Synchronisation terminée: ${syncedCount} sprint(s) mis à jour`
    );
    return { synced: syncedCount };
  } catch (error) {
    logger.error("❌ Erreur lors de la synchronisation:", error);
    throw error;
  }
};

//  Debug : Vérifier l'état d'une User Story spécifique
export const debugUserStory = async (code: string): Promise<void> => {
  try {
    logger.debug(`🔍 Debug User Story ${code}:`);

    const userStoriesSnapshot = await getDocs(collection(db, "user_stories"));
    const userStories = userStoriesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserStory[];

    const us = userStories.find((story) => story.code === code);
    if (!us) {
      console.log(`❌ User Story ${code} non trouvée`);
      return;
    }

    console.log(`📋 User Story ${code} trouvée:`);
    console.log(`  ID: ${us.id}`);
    console.log(`  Title: ${us.title}`);
    console.log(`  Badge: ${us.badge}`);
    console.log(`  SprintId: ${us.sprintId}`);

    if (us.sprintId) {
      const sprint = await getSprintById(us.sprintId);
      if (sprint) {
        console.log(`  Sprint: ${sprint.title} (status: ${sprint.status})`);
      }
    }

    console.log(`  Données complètes:`, JSON.stringify(us, null, 2));
  } catch (error) {
    console.error("❌ Erreur debug:", error);
  }
};

//  Nettoyer les badges "sprint" des tâches et User Stories des sprints terminés
export const cleanupCompletedSprintsBadges = async (): Promise<{
  cleaned: number;
  userStoriesCleaned: number;
  tasksCleaned: number;
}> => {
  try {
    console.log("🧹 Nettoyage des badges des sprints terminés...");

    // Récupérer tous les sprints terminés
    const sprints = await getAllSprints();
    const completedSprints = sprints.filter(
      (sprint) => sprint.status === "done"
    );

    if (completedSprints.length === 0) {
      console.log("ℹ️ Aucun sprint terminé trouvé");
      return { cleaned: 0, userStoriesCleaned: 0, tasksCleaned: 0 };
    }

    console.log(`📊 ${completedSprints.length} sprint(s) terminé(s) trouvé(s)`);

    // Récupérer toutes les User Stories et Tasks
    const userStoriesSnapshot = await getDocs(collection(db, "user_stories"));
    const userStories = userStoriesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserStory[];

    const tasksSnapshot = await getDocs(collection(db, "backlog_tasks"));
    const tasks = tasksSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as BacklogTask[];

    console.log(
      `📋 ${userStories.length} User Stories et ${tasks.length} tâches trouvées`
    );

    let userStoriesCleanedCount = 0;
    let tasksCleanedCount = 0;

    for (const sprint of completedSprints) {
      try {
        console.log(`🔍 Nettoyage du sprint terminé: ${sprint.title}`);

        // Nettoyer les User Stories du sprint terminé
        const sprintUserStories = userStories.filter(
          (story) => story.sprintId === sprint.id && story.badge === "sprint"
        );

        if (sprintUserStories.length > 0) {
          console.log(
            `📋 ${sprintUserStories.length} User Stories à nettoyer dans ${sprint.title}`
          );

          const userStoryCollection = collection(db, "user_stories");
          const userStoryUpdates = sprintUserStories.map(async (story) => {
            try {
              const storyRef = doc(userStoryCollection, story.id);
              await updateDoc(storyRef, {
                badge: null, // Retirer le badge "sprint"
              });
              console.log(`  ✅ Badge retiré de l'US "${story.code}"`);
              return true;
            } catch (storyError) {
              console.error(
                `  ❌ Erreur pour l'US "${story.code}":`,
                storyError
              );
              return false;
            }
          });

          const storyResults = await Promise.all(userStoryUpdates);
          const storySuccessCount = storyResults.filter(Boolean).length;
          userStoriesCleanedCount += storySuccessCount;

          console.log(
            `   ✅ ${storySuccessCount}/${sprintUserStories.length} User Stories nettoyées avec succès`
          );
        } else {
          console.log(
            `   ℹ️ Aucune User Story avec badge "sprint" trouvée dans ${sprint.title}`
          );
        }

        // Trouver les User Stories du sprint (pour identifier les tâches)
        const sprintUserStoryIds = userStories
          .filter((story) => story.sprintId === sprint.id)
          .map((story) => story.id);

        console.log(
          `   🎯 ${sprintUserStoryIds.length} User Stories dans ce sprint`
        );

        // Trouver les tasks liées à ce sprint
        const sprintTasks = tasks.filter(
          (task) =>
            task.userStoryIds?.some((usId) =>
              sprintUserStoryIds.includes(usId)
            ) && task.badge === "sprint" // Seulement celles qui ont encore le badge
        );

        if (sprintTasks.length > 0) {
          console.log(
            `📝 ${sprintTasks.length} tâches à nettoyer dans ${sprint.title}`
          );

          // Retirer le badge "sprint" de toutes ces tâches
          const taskCollection = collection(db, "backlog_tasks");
          const taskUpdates = sprintTasks.map(async (task) => {
            try {
              const taskRef = doc(taskCollection, task.id!);
              await updateDoc(taskRef, {
                badge: null, // Retirer le badge "sprint"
              });
              console.log(`  ✅ Badge retiré de "${task.title}"`);
              return true;
            } catch (taskError) {
              console.error(
                `  ❌ Erreur pour la tâche "${task.title}":`,
                taskError
              );
              return false;
            }
          });

          const taskResults = await Promise.all(taskUpdates);
          const taskSuccessCount = taskResults.filter(Boolean).length;
          tasksCleanedCount += taskSuccessCount;

          console.log(
            `   ✅ ${taskSuccessCount}/${sprintTasks.length} tâches nettoyées avec succès`
          );
        } else {
          console.log(
            `   ℹ️ Aucune tâche avec badge "sprint" trouvée dans ${sprint.title}`
          );
        }
      } catch (sprintError) {
        console.error(
          `❌ Erreur lors du traitement du sprint ${sprint.title}:`,
          sprintError
        );
      }
    }

    const totalCleaned = userStoriesCleanedCount + tasksCleanedCount;
    console.log(
      `✅ Nettoyage terminé: ${totalCleaned} éléments nettoyés au total (${userStoriesCleanedCount} User Stories + ${tasksCleanedCount} tâches)`
    );
    return {
      cleaned: totalCleaned,
      userStoriesCleaned: userStoriesCleanedCount,
      tasksCleaned: tasksCleanedCount,
    };
  } catch (error) {
    console.error("❌ Erreur lors du nettoyage des badges:", error);
    throw error;
  }
};
