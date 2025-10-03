import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { QuizService, Question } from '../quiz.service';
import { HttpClientModule } from '@angular/common/http';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  // providers: [QuizService],
  templateUrl: './quiz.component.html',
  styleUrls: ['./quiz.component.css']
})
export class QuizComponent implements OnInit, OnDestroy {
  questions: Question[] = [];
  currentQuestionIndex = 0;
  score = 0;
  isQuizFinished = false;
  timer!: Subscription;
  timeLeft = 60; // Time per question in seconds
  totalTime = 60;

  private platformId: Object;

  constructor(
    private quizService: QuizService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.platformId = platformId;
  }

  ngOnInit(): void {
    this.quizService.getQuestions().subscribe(questions => {
      this.questions = questions;
      // Start the timer only in the browser to prevent SSR issues
      if (isPlatformBrowser(this.platformId)) {
        this.startTimer();
      }
    });
  }

  startTimer(): void {
    this.timer = interval(1000).subscribe(() => {
      this.timeLeft--;
      if (this.timeLeft === 0) {
        this.nextQuestion();
      }
    });
  }

  answerQuestion(option: string): void {
    if (this.questions[this.currentQuestionIndex].correctAnswer === option) {
      this.score++;
    }
    this.nextQuestion();
  }

  nextQuestion(): void {
    this.currentQuestionIndex++;
    if (this.currentQuestionIndex < this.questions.length) {
      this.timeLeft = this.totalTime; // Reset timer for the next question
    } else {
      this.isQuizFinished = true;
      if (this.timer) {
        this.timer.unsubscribe();
      }
    }
  }

  resetQuiz(): void {
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.isQuizFinished = false;
    this.timeLeft = this.totalTime;
    if (isPlatformBrowser(this.platformId)) {
      this.startTimer();
    }
  }

  ngOnDestroy(): void {
    if (this.timer) {
      this.timer.unsubscribe();
    }
  }
}
