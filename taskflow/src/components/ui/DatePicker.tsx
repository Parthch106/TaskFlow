'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import * as Popover from '@radix-ui/react-popover'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface DatePickerProps {
  date?: Date | null
  onChange: (date: Date | null) => void
  label?: string
  placeholder?: string
  className?: string
}

export function DatePicker({ date, onChange, label, placeholder = 'Select date', className }: DatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">
          {label}
        </label>
      )}
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger asChild>
          <button
            type="button"
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3.5 bg-muted/30 border border-border rounded-2xl transition-all hover:border-primary/50 text-left outline-none",
              !date && "text-muted-foreground/40",
              isOpen && "ring-2 ring-primary/20 border-primary"
            )}
          >
            <CalendarIcon className={cn("w-4 h-4", date ? "text-primary" : "text-muted-foreground")} />
            <span className="text-sm font-bold flex-1 truncate">
              {date ? format(date, 'PPP') : placeholder}
            </span>
          </button>
        </Popover.Trigger>

        <AnimatePresence>
          {isOpen && (
            <Popover.Portal forceMount>
              <Popover.Content
                side="bottom"
                align="start"
                sideOffset={12}
                collisionPadding={20}
                asChild
                className="z-[100] outline-none"
              >
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="bg-card border border-border p-4 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-black/10 min-w-[300px]"
                >
                  <DayPicker
                    mode="single"
                    selected={date || undefined}
                    onSelect={(d) => {
                      onChange(d || null)
                      setIsOpen(false)
                    }}
                    className="p-0"
                    classNames={{
                      months: "relative",
                      month: "space-y-4",
                      month_caption: "flex justify-center pt-1 relative items-center h-10 mb-2",
                      caption_label: "text-xs font-black uppercase tracking-[0.2em] text-foreground/80",
                      nav: "flex items-center gap-1 absolute right-0 top-0 z-10",
                      button_previous: cn(
                        "h-8 w-8 bg-muted/30 p-0 hover:bg-primary hover:text-white transition-all",
                        "border border-border/50 rounded-xl flex items-center justify-center opacity-100"
                      ),
                      button_next: cn(
                        "h-8 w-8 bg-muted/30 p-0 hover:bg-primary hover:text-white transition-all",
                        "border border-border/50 rounded-xl flex items-center justify-center opacity-100"
                      ),
                      month_grid: "w-full border-collapse space-y-1",
                      weekdays: "flex justify-between mb-2",
                      weekday: "text-muted-foreground/40 w-9 font-black text-[9px] uppercase tracking-widest text-center",
                      week: "flex w-full mt-1 justify-between",
                      day: "h-9 w-9 p-0 relative flex items-center justify-center focus-within:z-20",
                      day_button: cn(
                        "h-9 w-9 p-0 font-bold hover:bg-primary/10 hover:text-primary rounded-xl transition-all cursor-pointer flex items-center justify-center border-none bg-transparent outline-none"
                      ),
                      selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground shadow-lg shadow-primary/30",
                      today: "text-primary font-black ring-2 ring-primary/20",
                      outside: "text-muted-foreground/10 opacity-30",
                      disabled: "text-muted-foreground/5 opacity-10",
                      hidden: "invisible",
                    }}
                    components={{
                      Chevron: ({ orientation }) => orientation === 'left' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />,
                    }}
                  />
                  <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-muted-foreground/30">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/20 animate-pulse" />
                      <span>Sync Active</span>
                    </div>
                    <span className="text-primary/20">v0.9.14</span>
                  </div>
                </motion.div>
              </Popover.Content>
            </Popover.Portal>
          )}
        </AnimatePresence>
      </Popover.Root>
    </div>
  )
}
