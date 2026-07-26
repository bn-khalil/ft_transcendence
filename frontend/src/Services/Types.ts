import type React from "react"

export interface ButtonProps{
    value: string,
    className?: string
}

export interface FilterSectionType{
    title: string,
    defaultOpen?: boolean,
    children: React.ReactNode
}