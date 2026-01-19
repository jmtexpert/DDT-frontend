"use client"

import type React from "react"

import { useState, type InputHTMLAttributes, forwardRef } from "react"
import { cn } from "@/lib/utils"

interface AnimatedInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false)
    const [hasValue, setHasValue] = useState(false)

    const handleFocus = () => setIsFocused(true)
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false)
      setHasValue(e.target.value.length > 0)
    }
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(e.target.value.length > 0)
      props.onChange?.(e)
    }

    const isActive = isFocused || hasValue

    return (
      <div className="relative w-full">
        <div className="relative">
          <input
            ref={ref}
            id={id}
            className={cn(
              "peer w-full rounded-lg border-2 bg-white px-4 py-3 pt-6 text-gray-900 outline-none transition-all duration-300",
              "border-gray-200 focus:border-red-600",
              "placeholder-transparent",
              error && "border-red-400 focus:border-red-600",
              className,
            )}
            placeholder={label}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            {...props}
          />
          <label
            htmlFor={id}
            className={cn(
              "pointer-events-none absolute left-4 transition-all duration-300 ease-out",
              isActive ? "top-2 text-xs font-medium text-red-600" : "top-1/2 -translate-y-1/2 text-base text-gray-400",
              error && "text-red-500",
            )}
          >
            {label}
          </label>
          {/* Animated bottom border */}
          <div
            className={cn(
              "absolute bottom-0 left-1/2 h-0.5 -translate-x-1/2 bg-gradient-to-r from-red-600 to-red-500 transition-all duration-300",
              isFocused ? "w-full" : "w-0",
            )}
          />
        </div>
        {error && (
          <p className="mt-1 text-xs text-red-500 animate-in fade-in slide-in-from-top-1 duration-200">{error}</p>
        )}
      </div>
    )
  },
)

AnimatedInput.displayName = "AnimatedInput"
