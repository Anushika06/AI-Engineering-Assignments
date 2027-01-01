import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import AnswerReview, { RUBRICS } from "../models/AnswerReview.js";
import { generateQuestions, evaluateAnswer } from "../services/interview.service.js";
import { findByIdOrFail, requireText } from "../utils/validate.js";
import { HttpError } from "../utils/errors.js";

export async function generatePractice(req, res) {
  const { profileId, questionCount } = req.body ?? {};
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    throw new HttpError(400, "questionCount must be a whole number from 1 to 10");
  }
  const profile = await findByIdOrFail(InterviewProfile, profileId, "profile");

  const questionsText = await generateQuestions(profile, questionCount);
  res.status(201).json(await PracticeSet.create({ profileId: profile._id, questionsText }));
}

export async function reviewAnswer(req, res) {
  const { profileId, rubric = "conceptual" } = req.body ?? {};
  const question = requireText(req.body?.question, "question", 1000);
  const answer = requireText(req.body?.answer, "answer", 5000);
  if (!RUBRICS.includes(rubric)) {
    throw new HttpError(400, `rubric must be one of: ${RUBRICS.join(", ")}`);
  }
  const profile = await findByIdOrFail(InterviewProfile, profileId, "profile");

  const feedback = await evaluateAnswer(profile, question, answer, rubric);
  const review = await AnswerReview.create({ profileId: profile._id, question, answer, rubric, feedback });
  res.status(201).json(review);
}
