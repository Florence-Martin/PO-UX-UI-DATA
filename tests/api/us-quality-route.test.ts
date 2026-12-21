import { NextRequest } from "next/server";
import { POST } from "@/app/api/ai/us-quality/route";

describe("POST /api/ai/us-quality", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renvoie les détails de validation quand le titre est vide", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const request = new NextRequest("http://localhost/api/ai/us-quality", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "",
        description: "Exporter le tableau de bord",
        acceptanceCriteria: "Le fichier est téléchargé",
      }),
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      success: false,
      details: [{ path: ["title"], message: "Le titre est requis" }],
    });
  });
});
