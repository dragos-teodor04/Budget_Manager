import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { TransactionCategory, TransactionRequest, TransactionResponse, TransactionType } from "../models/transaction.model";

@Injectable({ providedIn: 'root'})
export class TransactionService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/transactions';

    getFiltered(startDate: string, endDate: string, type?: TransactionType, category?: TransactionCategory): Observable<TransactionResponse[]> {
        let params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);

        if (type) params = params.set('type', type);
        if (category) params = params.set('category', category);

        return this.http.get<TransactionResponse[]>(`${this.apiUrl}/filter`, { params });
    }

    exportCsv(startDate: string, endDate: string): Observable<Blob> {
        const params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);

        return this.http.get(`${this.apiUrl}/export`, { params, responseType: 'blob' });
    }
    createTransaction(body: TransactionRequest): Observable<TransactionResponse>{
        return this.http.post<TransactionResponse>(this.apiUrl, body);
    }

    updateTransaction(id: number, body: TransactionRequest): Observable<TransactionResponse> {
        return this.http.put<TransactionResponse>(`${this.apiUrl}/${id}`, body);
    }

    deleteTransaction(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}