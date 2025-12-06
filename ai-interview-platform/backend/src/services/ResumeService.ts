import fs from 'fs';
// @ts-ignore
const pdfParse = require('pdf-parse');
import prisma from '../utils/prisma';

export class ResumeService {
  static async parseAndSave(userId: string, filePath: string) {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    const resumeText = data.text;

    // Create a new interview session initialized with this resume
    const interview = await prisma.interview.create({
      data: {
        userId,
        resumeText,
        status: 'PENDING',
      },
    });

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    return interview;
  }
}
