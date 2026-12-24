import { reviews } from "@/data/reviews";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useIsMobile } from "@/hooks/use-mobile";

function ReviewCard({
  id,
  text,
  author,
  car,
}: {
  id: number;
  text: string;
  author: string;
  car: string;
}) {
  return (
    <article data-review-id={id} className="card-surface flex min-h-56 flex-col rounded-2xl p-5">
      <div className="flex gap-1 text-primary" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.5 14.7 9l6.8.6-5.2 4.5 1.6 6.6L12 17.3 6.1 20.7l1.6-6.6L2.5 9.6 9.3 9 12 2.5Z" />
          </svg>
        ))}
      </div>
      <p className="mt-4 flex-1 text-sm text-muted-foreground">{text}</p>
      <div className="mt-4 border-t border-border/60 pt-3">
        <div className="text-sm font-semibold">{author}</div>
        <div className="text-xs text-muted-foreground">{car}</div>
      </div>
    </article>
  );
}

export function ReviewsCarousel() {
  const isMobile = useIsMobile();

  return (
    <Carousel
      opts={{
        align: "start",
        slidesToScroll: isMobile ? 1 : 3,
      }}
      className="px-10 md:px-12"
    >
      <CarouselContent>
        {reviews.map((review) => (
          <CarouselItem key={review.id} className="basis-full md:basis-1/3">
            <ReviewCard id={review.id} text={review.text} author={review.author} car={review.car} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious
        className="left-0 top-1/2 h-10 w-10 border-border bg-background/80 text-foreground hover:border-primary hover:bg-background hover:text-primary"
        aria-label="Предыдущие отзывы"
      />
      <CarouselNext
        className="right-0 top-1/2 h-10 w-10 border-border bg-background/80 text-foreground hover:border-primary hover:bg-background hover:text-primary"
        aria-label="Следующие отзывы"
      />
    </Carousel>
  );
}
