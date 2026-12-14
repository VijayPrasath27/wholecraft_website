import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import { CaseStudy, ProjectFeedbackComment } from '../../data/portfolio.data';

const STORAGE_PREFIX = 'wholecraft_project_feedback_v1_';

@Component({
  selector: 'app-project-feedback',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pt-6 hairline-border-top space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 class="font-display text-headline-sm text-on-surface">Feedback</h4>
          <p class="text-body-sm text-on-surface-variant">
            Feedback stays in this browser. It is not sent to the Wholecraft team.
          </p>
        </div>

        @if (averageRating(); as rating) {
          <div
            class="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#14171D] hairline-border self-start sm:self-auto"
          >
            <span aria-hidden="true" class="material-symbols-outlined text-primary text-[18px]">star</span>
            <span class="font-display font-bold text-body-md text-on-surface">{{ rating }}</span>
            <span class="font-label text-label-sm text-secondary">
              ({{ comments().length }} {{ comments().length === 1 ? 'rating' : 'ratings' }})
            </span>
          </div>
        } @else {
          <span class="font-label text-label-sm text-secondary">No ratings yet</span>
        }
      </div>

      <!-- Interactive Star Selector + Comment Form -->
      <form
        (submit)="submitFeedback($event)"
        class="rounded-lg bg-[#0B0D10] hairline-border p-4 md:p-5 space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span class="font-label text-label-sm uppercase tracking-wider text-secondary">
            YOUR RATING
          </span>
          <div class="flex items-center gap-1" role="group" aria-label="Select a rating">
            @for (star of stars; track star) {
              <button
                type="button"
                (click)="selectedRating.set(star)"
                (mouseenter)="hoverRating.set(star)"
                (mouseleave)="hoverRating.set(0)"
                [attr.aria-label]="'Rate ' + star + ' out of 5 stars'"
                [attr.aria-pressed]="selectedRating() === star"
                class="p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                <span
                  aria-hidden="true"
                  class="material-symbols-outlined text-[22px] transition-colors"
                  [class.text-primary]="(hoverRating() || selectedRating()) >= star"
                  [class.text-outline]="(hoverRating() || selectedRating()) < star"
                  [style.font-variation-settings]="
                    starVariation((hoverRating() || selectedRating()) >= star)
                  "
                >
                  star
                </span>
              </button>
            }
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3">
          <input
            type="text"
            required
            [value]="authorName()"
            (input)="authorName.set($any($event.target).value)"
            placeholder="Your name"
            class="w-full rounded-lg bg-[#14171D] hairline-border px-3.5 py-2.5 text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
          />
          <textarea
            rows="3"
            required
            [value]="commentText()"
            (input)="commentText.set($any($event.target).value)"
            placeholder="Leave a comment or suggestion for this demo project..."
            class="w-full rounded-lg bg-[#14171D] hairline-border px-3.5 py-2.5 text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus-visible:border-primary focus:border-primary"
          ></textarea>
        </div>

        <div class="flex items-center justify-between gap-3">
          @if (feedbackStatus(); as status) {
            <span role="status" class="font-label text-label-sm text-success">
              {{ status }}
            </span>
          } @else {
            <span></span>
          }
          <button
            type="submit"
            class="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 text-label-md font-semibold hover:brightness-110 transition-all duration-state-change"
          >
            <span>Submit Feedback</span>
          </button>
        </div>
      </form>

      <!-- Comments List -->
      <div class="space-y-3">
        @if (comments().length) {
          @for (comment of comments(); track comment.id) {
            <div class="rounded-lg bg-[#14171D] hairline-border p-4 space-y-2">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <span class="font-display font-semibold text-body-sm text-on-surface">
                    {{ comment.author }}
                  </span>
                  <span class="font-label text-[11px] text-secondary">
                    {{ comment.createdAt }}
                  </span>
                </div>
                <div
                  class="flex items-center gap-0.5"
                  [attr.aria-label]="comment.rating + ' out of 5 stars'"
                >
                  @for (star of stars; track star) {
                    <span
                      aria-hidden="true"
                      class="material-symbols-outlined text-[14px]"
                      [class.text-primary]="comment.rating >= star"
                      [class.text-outline]="comment.rating < star"
                      [style.font-variation-settings]="starVariation(comment.rating >= star)"
                    >
                      star
                    </span>
                  }
                </div>
              </div>
              <p class="text-body-sm text-on-surface-variant leading-relaxed">
                {{ comment.text }}
              </p>
            </div>
          }
        } @else {
          <p class="text-body-sm text-on-surface-variant">No feedback yet.</p>
        }
      </div>
    </div>
  `,
})
export class ProjectFeedbackComponent {
  readonly project = input.required<CaseStudy>();

  readonly stars = [1, 2, 3, 4, 5];
  readonly selectedRating = signal<number>(5);
  readonly hoverRating = signal<number>(0);
  readonly authorName = signal<string>('');
  readonly commentText = signal<string>('');
  readonly feedbackStatus = signal<string | null>(null);
  readonly comments = signal<ProjectFeedbackComment[]>([]);

  readonly averageRating = computed(() => {
    const list = this.comments();
    if (!list.length) return null;
    const sum = list.reduce((acc, c) => acc + c.rating, 0);
    return (sum / list.length).toFixed(1);
  });

  constructor() {
    effect(() => {
      const current = this.project();
      this.selectedRating.set(5);
      this.hoverRating.set(0);
      this.authorName.set('');
      this.commentText.set('');
      this.feedbackStatus.set(null);
      this.comments.set(this.loadCommentsForProject(current));
    });
  }

  starVariation(filled: boolean): string {
    return filled ? "'FILL' 1" : "'FILL' 0";
  }

  submitFeedback(event: Event): void {
    event.preventDefault();
    const current = this.project();
    const author = this.authorName().trim();
    const text = this.commentText().trim();
    if (!author || !text) return;

    const entry: ProjectFeedbackComment = {
      id: `${current.id}-${Date.now()}`,
      author,
      rating: this.selectedRating(),
      text,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const updated = [entry, ...this.comments()];
    this.comments.set(updated);
    const saved = this.saveCommentsForProject(current.id, updated);

    this.authorName.set('');
    this.commentText.set('');
    this.selectedRating.set(5);
    this.feedbackStatus.set(
      saved
        ? 'Saved in this browser only. The Wholecraft team will not receive it.'
        : 'Could not save this feedback in the browser. It was not sent to the team.',
    );
  }

  private loadCommentsForProject(project: CaseStudy): ProjectFeedbackComment[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${project.id}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as ProjectFeedbackComment[];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Could not read locally stored project feedback.', error);
      return [];
    }
  }

  private saveCommentsForProject(projectId: string, list: ProjectFeedbackComment[]): boolean {
    if (typeof localStorage === 'undefined') return false;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${projectId}`, JSON.stringify(list));
      return true;
    } catch (error) {
      console.error('Could not save project feedback in local storage.', error);
      return false;
    }
  }
}
