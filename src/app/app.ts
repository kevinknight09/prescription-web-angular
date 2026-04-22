import { Component, signal } from '@angular/core';
import { ApiService } from './api.service';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  providers: [],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  // UI state
  protected readonly title = signal('Prescription AI – Web');
  imageBase64: string = '';
  analysisResult: string = '';
  translatedResult: string = '';
  targetLanguage: string = 'es'; // default Spanish
  loading: boolean = false;
  errorMessage: string = '';

  constructor(private api: ApiService) {}

  // Called when a file is selected via the <input type="file">
  async onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      // Strip data URL prefix if present
      this.imageBase64 = result.replace(/^data:.*;base64,/, '');
      await this.analyzePrescription();
    };
    reader.readAsDataURL(file);
  }

  async analyzePrescription() {
    if (!this.imageBase64) return;
    this.loading = true;
    this.errorMessage = '';
    try {
      const resp = await firstValueFrom(this.api.analyze(this.imageBase64));
      this.analysisResult = resp.Text;
      this.translatedResult = '';
    } catch (e: any) {
      this.errorMessage = e.message ?? 'Failed to analyze prescription';
    } finally {
      this.loading = false;
    }
  }

  async translate() {
    if (!this.analysisResult) return;
    this.loading = true;
    this.errorMessage = '';
    try {
      const resp = await firstValueFrom(this.api.translate(this.analysisResult, this.targetLanguage));
      this.translatedResult = resp?.TranslatedText ?? '';
    } catch (e: any) {
      this.errorMessage = e.message ?? 'Translation failed';
    } finally {
      this.loading = false;
    }
  }
}
