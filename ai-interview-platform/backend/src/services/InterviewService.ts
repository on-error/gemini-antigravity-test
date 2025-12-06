import prisma from '../utils/prisma';
import { AIService } from './AIService';

export class InterviewService {
  static async createInterview(userId: string, resumeText: string, roundsConfig: { type: string }[]) {
    const interview = await prisma.interview.create({
      data: {
        userId,
        resumeText,
        status: 'PENDING',
        rounds: {
          create: roundsConfig.map((round, index) => ({
            type: round.type,
            order: index + 1,
            status: 'PENDING',
          })),
        },
      },
      include: { rounds: true },
    });
    return interview;
  }

  static async addRounds(interviewId: string, roundsConfig: { type: string }[]) {
    // First check if interview exists
    const interview = await prisma.interview.findUnique({ where: { id: interviewId } });
    if (!interview) throw new Error('Interview not found');

    // Create rounds
    await prisma.$transaction(
      roundsConfig.map((round, index) =>
        prisma.round.create({
          data: {
            interviewId,
            type: round.type,
            order: index + 1,
            status: 'PENDING',
          },
        })
      )
    );

    return await prisma.interview.findUnique({
      where: { id: interviewId },
      include: { rounds: true },
    });
  }

  static async startRound(roundId: string) {
    const round = await prisma.round.findUnique({
      where: { id: roundId },
      include: { interview: true },
    });

    if (!round) throw new Error('Round not found');

    // Generate questions
    const questionsText = await AIService.generateQuestions(round.interview.resumeText, round.type);
    
    // Save questions
    await prisma.$transaction(
      questionsText.map((text) =>
        prisma.question.create({
          data: {
            roundId: round.id,
            text,
          },
        })
      )
    );

    await prisma.round.update({
      where: { id: roundId },
      data: { status: 'IN_PROGRESS' },
    });

    return await prisma.question.findMany({ where: { roundId } });
  }

  static async submitAnswer(questionId: string, answerText: string) {
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) throw new Error('Question not found');

    const analysis = await AIService.analyzeAnswer(question.text, answerText);

    const answer = await prisma.answer.create({
      data: {
        questionId,
        transcript: answerText,
        feedback: analysis.feedback,
        score: analysis.score,
      },
    });

    return answer;
  }

  static async getInterview(interviewId: string) {
    return await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        rounds: {
          include: {
            questions: {
              include: { answer: true },
            },
          },
        },
      },
    });
  }
}
