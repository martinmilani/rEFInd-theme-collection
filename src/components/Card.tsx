import GitHubIcon from "@src/icons/GitHubIcon.tsx";
import CodebergIcon from "@src/icons/CodebergIcon.tsx";
import ImageCarousel from "./ImageCarousel";
import ImagePlaceholder from "./ImagePlaceholder.tsx";

type Props = {
  id: string;
  slug: string;
  name: string;
  description: string;
  link: string;
  user: string;
  user_url: string;
  images: string[];
  recently_added: boolean;
  popular: boolean;
};

export default function Card({
  slug,
  name,
  description,
  user,
  user_url,
  images,
  recently_added,
  popular
}: Props) {
  return (
    <div className="w-full">
      <div className="relative">
        <div
          data-vt={slug}
          className="aspect-video h-auto overflow-hidden rounded-lg transition duration-200 ease-in-out lg:hover:-translate-y-1 lg:hover:shadow-xl"
        >
          <a href={`/themes/${slug}/`}>
            {images.length === 0 ? (
              <ImagePlaceholder />
            ) : (
              <ImageCarousel images={images} alt={name} />
            )}
          </a>
        </div>

        <div className="px-1 py-4">
          <div className="flex w-full flex-row items-center justify-between gap-x-2">
            <div className="flex w-full flex-row items-center justify-between gap-x-1">
              <a
                href={`/themes/${slug}/`}
                className="font-medium transition hover:text-dracula-400"
              >
                {name}
              </a>
              {recently_added ? (
                <span className="me-2 cursor-default rounded-full bg-dracula-400 px-2.5 py-0.5 text-xs font-medium text-white">
                  New!
                </span>
              ) : (
                popular && (
                  <span className="me-2 shrink-0 cursor-default rounded-full border border-dracula-400 px-2.5 py-0.5 text-xs font-medium text-dracula-600 dark:text-dracula-300">
                    Popular
                  </span>
                )
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <p className="mt-2 line-clamp-1 font-sans text-sm font-normal text-gray-900/70 dark:text-white/70">
              {description || "No description available"}
            </p>
            <a
              href={user_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center gap-x-1 text-xs font-normal text-gray-900/70 transition hover:text-dracula-400 dark:text-white/70 dark:hover:text-dracula-400"
            >
              {user_url.startsWith("https://github.com/") ? (
                <GitHubIcon className="size-4" />
              ) : (
                <CodebergIcon className="size-4" />
              )}
              {user}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
