import { ButtonLink } from "@/components/button";
import { en } from "@/i18n/dictionaries/en";

// not-found receives no params, so it cannot know the locale of the
// missing page. It renders in English and links to the root, where the
// proxy sends the visitor to their own language.
export default function NotFound() {
  return (
    <main id="content" className="flex flex-1 flex-col justify-center px-4 py-24">
      <div className="mx-auto flex w-full max-w-[680px] flex-col items-start gap-6">
        <p className="label figure">404</p>
        <h1 className="text-4xl font-medium">{en.notFound.title}</h1>
        <p className="text-lg text-ink-muted">{en.notFound.body}</p>
        <ButtonLink href="/" variant="secondary">
          {en.notFound.cta}
        </ButtonLink>
      </div>
    </main>
  );
}
