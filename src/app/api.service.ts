import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ScanAnalysisResult } from './models/scan-analysis-result.model';

interface AnalyzeResponse { Text: string; }
interface TranslateResponse { TranslatedText: string; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = '/api/prescription'; // proxy will forward to backend
  private readonly uploadUrl = '/api/ScanReport/upload';

  constructor(private http: HttpClient) { }

  analyze(imageBase64: string): Observable<AnalyzeResponse> {
    const body = { Base64Image: imageBase64 };
    return this.http.post<AnalyzeResponse>(`${this.baseUrl}/analyze`, body);
  }

  translate(text: string, targetLanguage: string): Observable<TranslateResponse> {
    const body = { Text: text, TargetLanguage: targetLanguage };
    return this.http.post<TranslateResponse>(`${this.baseUrl}/translate`, body);
  }

  uploadDocument(file: File): Observable<ScanAnalysisResult> {
    const formData = new FormData();

    formData.append('file', file)

    return this.http.post<ScanAnalysisResult>(this.uploadUrl, formData)
  }
}
