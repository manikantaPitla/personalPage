"use client";

import { useEffect, useState } from "react";

interface TypewriterProps {
    words: string[];
    typingSpeed?: number;
    deletingSpeed?: number;
    delayBetweenWords?: number;
}

export default function Typewriter({ words, typingSpeed = 80, deletingSpeed = 40, delayBetweenWords = 1800 }: TypewriterProps) {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [currentText, setCurrentText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const hasWords = Array.isArray(words) && words.length > 0;

    useEffect(() => {
        if (!hasWords) return;

        const activeWord = words[currentWordIndex] || "";

        const timeout = setTimeout(
            () => {
                if (!isDeleting && currentText === activeWord) {
                    setTimeout(() => setIsDeleting(true), delayBetweenWords);
                    return;
                }

                if (isDeleting && currentText === "") {
                    setIsDeleting(false);
                    setCurrentWordIndex((prev) => (prev + 1) % words.length);
                    return;
                }

                setCurrentText((prev) => (isDeleting ? activeWord.substring(0, prev.length - 1) : activeWord.substring(0, prev.length + 1)));
            },
            isDeleting ? deletingSpeed : typingSpeed
        );

        return () => clearTimeout(timeout);
    }, [currentText, isDeleting, currentWordIndex, words, typingSpeed, deletingSpeed, delayBetweenWords, hasWords]);

    if (!hasWords) return null;

    return (
        <span className="inline-flex items-center font-bold text-foreground">
            <span>{currentText}</span>
            <span className="ml-[2px] w-[2.5px] h-[1.1em] bg-foreground opacity-70 animate-pulse" style={{ animationDuration: "1s" }} />
        </span>
    );
}
