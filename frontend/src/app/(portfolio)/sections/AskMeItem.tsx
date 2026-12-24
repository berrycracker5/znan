import clsx from "clsx";
import { ChevronDownIcon } from "lucide-react";
import React, { useId, useState } from "react";

interface AboutMeItemProps {
  className?: string;
  question?: string;
  answer?: string | React.ReactNode;
}

const AskMeItem: React.FC<AboutMeItemProps> = ({
  className,
  question,
  answer,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const answerId = useId();

  return (
    <div className={clsx("w-full", className)}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={clsx(
          "flex w-full cursor-pointer items-center justify-between gap-4 rounded-md border-2 text-start transition-all duration-500 ease-in-out",
          isOpen
            ? "border-transparent py-2 font-medium text-gray-500 dark:text-gray-400"
            : "border-gray-800 px-6 py-6 font-bold tracking-wider hover:scale-102 md:px-8 lg:text-lg dark:border-gray-300"
        )}
      >
        <span>{question || ""}</span>
        <ChevronDownIcon
          aria-hidden
          className={clsx(
            "h-5 w-5 shrink-0 transition-transform duration-500",
            isOpen && "rotate-180"
          )}
        />
      </button>
      <div
        id={answerId}
        inert={!isOpen}
        className={clsx(
          "grid tracking-wide transition-all duration-500 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="px-0.5 py-2">{answer || ""}</div>
        </div>
      </div>
    </div>
  );
};

export default AskMeItem;
