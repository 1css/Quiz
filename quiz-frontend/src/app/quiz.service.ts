import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

import { isPlatformServer } from '@angular/common';
import { makeStateKey, TransferState } from '@angular/core';


export interface Question {
  _id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

const QUESTIONS_KEY = makeStateKey<Question[]>('quiz-questions');

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  private apiUrl = 'http://localhost:3000/api/questions';

  constructor(
    private http: HttpClient,
    private transferState: TransferState,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  getQuestions(): Observable<Question[]> {
    const isServer = isPlatformServer(this.platformId);
    const storedQuestions = this.transferState.get(QUESTIONS_KEY, null);

    if (storedQuestions) {
      this.transferState.remove(QUESTIONS_KEY);
      return of(storedQuestions);
    }

    return this.http.get<Question[]>(this.apiUrl).pipe(
      tap(questions => {
        if (isServer) {
          this.transferState.set(QUESTIONS_KEY, questions);
        }
      })
    );
  }
}
