import { Prediction, AcademicsData } from '../types';

// Per the user's request, this will read from the environment variable.
const ML_API_URL = process.env.NEXT_PUBLIC_ML_API_URL || "http://127.0.0.1:8000";

export async function getCareerPredictionFromML(
  personalAssessmentAnswers: Record<string, string> | null,
  aptitudeTestScore: number | null,
  academicsData: AcademicsData | null,
  currentEducation: string | null,
  streamSelectionAnswers: Record<string, string> | null,
): Promise<Prediction[]> {
  let profileText = `User Profile:\nCurrent Education: ${currentEducation || "Not provided"}\n`;

  if (academicsData) {
    profileText += `Academics: 10th - ${academicsData.tenth_marks}, 12th - ${academicsData.twelfth_marks}\n`;
    if (academicsData.entrance_exams?.length) {
      profileText += `Entrance Exams: ${academicsData.entrance_exams.map((e:any)=>`${e.name}:${e.score}`).join(", ")}\n`;
    }
  }

  if (aptitudeTestScore !== null) profileText += `Aptitude Test Score: ${aptitudeTestScore}/5\n`;

  profileText += `\nPersonal Assessment:\n`;
  for (const [k,v] of Object.entries(personalAssessmentAnswers || {})) {
    profileText += `- ${k.replace(/_/g," ")}: ${v}\n`;
  }

  if (streamSelectionAnswers) {
    profileText += `\nStream Selection:\n`;
    for (const [k,v] of Object.entries(streamSelectionAnswers)) {
      profileText += `- ${k.replace(/_/g," ")}: ${v}\n`;
    }
  }

  const res = await fetch(`${ML_API_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: profileText }),
  });

  if (!res.ok) {
    const txt = await res.text().catch(()=>"<no body>");
    console.error("ML API error:", res.status, txt);
    throw new Error(`ML API failed: ${res.status}`);
  }

  const data = await res.json();
  return Array.isArray(data.predictions) ? data.predictions : [];
}
