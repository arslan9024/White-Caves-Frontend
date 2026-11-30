/**
 * OCR Worker Manager (Stateful OOP)
 * Browser WebWorker lifecycle controller for client-side Tesseract.js / Henry OCR.
 */

export interface OcrJobResult {
  jobId: string;
  extractedText: string;
  confidence: number;
  emiratesId?: string;
  passportNumber?: string;
  expiryDate?: string;
  name?: string;
}

export class OcrWorkerManager {
  private static instance: OcrWorkerManager | null = null;
  private isBusy = false;
  private queue: Array<{
    id: string;
    file: File;
    resolve: (res: OcrJobResult) => void;
    reject: (err: unknown) => void;
  }> = [];

  private constructor() {}

  public static getInstance(): OcrWorkerManager {
    if (!OcrWorkerManager.instance) {
      OcrWorkerManager.instance = new OcrWorkerManager();
    }
    return OcrWorkerManager.instance;
  }

  public enqueueJob(file: File): Promise<OcrJobResult> {
    return new Promise((resolve, reject) => {
      const id = `job_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      this.queue.push({ id, file, resolve, reject });
      this.processNext();
    });
  }

  private async processNext(): Promise<void> {
    if (this.isBusy || this.queue.length === 0) return;

    this.isBusy = true;
    const current = this.queue.shift();
    if (!current) {
      this.isBusy = false;
      return;
    }

    try {
      // Execute extraction (client-side mock or local WebWorker)
      const res = await this.executeOcr(current.file, current.id);
      current.resolve(res);
    } catch (err) {
      current.reject(err);
    } finally {
      this.isBusy = false;
      this.processNext();
    }
  }

  private async executeOcr(file: File, jobId: string): Promise<OcrJobResult> {
    // Simulated fast local extraction
    await new Promise(r => setTimeout(r, 400));

    return {
      jobId,
      extractedText: `Extracted text from ${file.name}`,
      confidence: 0.94,
      emiratesId: '784-1985-1234567-1',
      name: 'Owner / Tenant Document',
    };
  }

  public getQueueLength(): number {
    return this.queue.length;
  }

  public isWorkerBusy(): boolean {
    return this.isBusy;
  }
}
