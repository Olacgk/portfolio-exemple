"use client"

import * as React from "react"
import { useEffect, useRef } from "react"

// Rayon max (en px) que peut parcourir chaque pupille depuis le centre de
// son oeil, pour rester a l'interieur du cercle blanc.
const MAX_OFFSET = 7

function Eye({
  eyeRef,
  pupilRef,
}: {
  eyeRef: React.RefObject<HTMLSpanElement | null>
  pupilRef: React.RefObject<HTMLSpanElement | null>
}) {
  return (
    <span
      ref={eyeRef}
      className="relative flex size-16 items-center justify-center rounded-full border-[3px] border-foreground bg-white sm:size-20"
    >
      <svg
        viewBox="0 0 32 8"
        className="absolute -top-4 left-1/2 h-3 w-9 -translate-x-1/2 text-foreground"
        aria-hidden="true"
      >
        <path
          d="M2 6 C 10 -2, 22 -2, 30 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span
        ref={pupilRef}
        className="size-6 rounded-full bg-foreground will-change-transform sm:size-7"
      />
    </span>
  )
}

export default function NotFoundEyes() {
  const leftEyeRef = useRef<HTMLSpanElement>(null)
  const rightEyeRef = useRef<HTMLSpanElement>(null)
  const leftPupilRef = useRef<HTMLSpanElement>(null)
  const rightPupilRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const eyes = [
      { eye: leftEyeRef, pupil: leftPupilRef },
      { eye: rightEyeRef, pupil: rightPupilRef },
    ]

    const movePupils = (clientX: number, clientY: number) => {
      for (const { eye, pupil } of eyes) {
        if (!eye.current || !pupil.current) continue
        const rect = eye.current.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        const angle = Math.atan2(clientY - centerY, clientX - centerX)
        const distance = Math.min(
          MAX_OFFSET,
          Math.hypot(clientX - centerX, clientY - centerY) / 8
        )
        const x = Math.cos(angle) * distance
        const y = Math.sin(angle) * distance
        pupil.current.style.transform = `translate(${x}px, ${y}px)`
      }
    }

    // Position de depart : les pupilles regardent legerement le contenu.
    movePupils(window.innerWidth / 2, window.innerHeight * 0.35)

    let frame: number | null = null
    const handlePointerMove = (event: PointerEvent) => {
      if (frame) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() =>
        movePupils(event.clientX, event.clientY)
      )
    }

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    })
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="flex items-center gap-6 sm:gap-8" aria-hidden="true">
      <Eye eyeRef={leftEyeRef} pupilRef={leftPupilRef} />
      <Eye eyeRef={rightEyeRef} pupilRef={rightPupilRef} />
    </div>
  )
}
