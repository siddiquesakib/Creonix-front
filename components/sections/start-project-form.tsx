"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2Icon, Loader2Icon, SendIcon } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createContact } from "@/lib/api/contacts"
import { getApiErrorMessage } from "@/lib/api/client"

const PROJECT_TYPES = [
  "Cartoon animation",
  "Motion graphics",
  "Logo animation",
  "Branding design",
  "Social content",
  "Something else",
] as const

const BUDGETS = [
  "Under $500",
  "$500 – $1,500",
  "$1,500 – $4,000",
  "$4,000 – $10,000",
  "$10,000+",
] as const

const TIMELINES = [
  "ASAP (under 1 week)",
  "1–2 weeks",
  "2–4 weeks",
  "1–2 months",
  "Flexible",
] as const

const startSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name."),
  email: z.string().trim().email("Enter a valid email address."),
  company: z.string().trim().max(120, "Keep this under 120 characters.").optional(),
  projectType: z.enum(PROJECT_TYPES, "Choose a project type."),
  budget: z.enum(BUDGETS, "Choose a budget range."),
  timeline: z.enum(TIMELINES, "Choose a timeline."),
  message: z
    .string()
    .trim()
    .min(20, "A little more detail helps us scope well (20+ characters).")
    .max(4000, "That is a bit long — 4000 characters max."),
})

type StartValues = z.infer<typeof startSchema>

export function StartProjectForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState("")

  const form = useForm<StartValues>({
    resolver: zodResolver(startSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      projectType: "Motion graphics",
      budget: "$1,500 – $4,000",
      timeline: "2–4 weeks",
      message: "",
    },
  })

  async function onSubmit(values: StartValues) {
    setIsSubmitting(true)
    setServerError("")

    try {
      await createContact({
        name: values.name,
        email: values.email,
        subject: `New project · ${values.projectType}`,
        message: [
          `Project type: ${values.projectType}`,
          `Budget: ${values.budget}`,
          `Timeline: ${values.timeline}`,
          values.company ? `Company: ${values.company}` : null,
          "",
          values.message,
        ]
          .filter((line) => line !== null)
          .join("\n"),
      })
      toast.success("Brief received — we'll reply within 24 hours.")
      setSent(true)
      form.reset()
    } catch (error) {
      const message = getApiErrorMessage(error)
      setServerError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const errors = form.formState.errors

  if (sent) {
    return (
      <div className="glass flex flex-col items-center justify-center rounded-3xl p-10 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
          <CheckCircle2Icon className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-semibold">
          Brief received
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Thanks for the detail. We&apos;ll review the scope and reply within 24
          hours with a direction and a fixed quote.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => setSent(false)}
        >
          Send another brief
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="glass space-y-5 rounded-3xl p-6 sm:p-8"
      noValidate
    >
      <div>
        <h2 className="font-heading text-xl font-semibold">Project starter</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Five short fields and we have enough to reply properly.
        </p>
      </div>

      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="start-name">Name</FieldLabel>
            <Input
              id="start-name"
              autoComplete="name"
              placeholder="Jane Doe"
              aria-invalid={Boolean(errors.name)}
              {...form.register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="start-email">Email</FieldLabel>
            <Input
              id="start-email"
              type="email"
              autoComplete="email"
              placeholder="jane@studio.com"
              aria-invalid={Boolean(errors.email)}
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.company)}>
          <FieldLabel htmlFor="start-company">Company / brand (optional)</FieldLabel>
          <Input
            id="start-company"
            autoComplete="organization"
            placeholder="Lumen Co."
            aria-invalid={Boolean(errors.company)}
            {...form.register("company")}
          />
          <FieldError errors={[errors.company]} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.projectType)}>
            <FieldLabel htmlFor="start-type">Project type</FieldLabel>
            <Controller
              control={form.control}
              name="projectType"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => field.onChange(value)}
                >
                  <SelectTrigger id="start-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_TYPES.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.projectType]} />
          </Field>

          <Field data-invalid={Boolean(errors.budget)}>
            <FieldLabel htmlFor="start-budget">Budget</FieldLabel>
            <Controller
              control={form.control}
              name="budget"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => field.onChange(value)}
                >
                  <SelectTrigger id="start-budget" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUDGETS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.budget]} />
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.timeline)}>
          <FieldLabel htmlFor="start-timeline">Timeline</FieldLabel>
          <Controller
            control={form.control}
            name="timeline"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => field.onChange(value)}
              >
                <SelectTrigger id="start-timeline" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMELINES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.timeline]} />
        </Field>

        <Field data-invalid={Boolean(errors.message)}>
          <FieldLabel htmlFor="start-message">
            What are you making?
          </FieldLabel>
          <Textarea
            id="start-message"
            rows={6}
            placeholder="The goal, the audience, references you love, and anything we should know."
            aria-invalid={Boolean(errors.message)}
            {...form.register("message")}
          />
          <FieldDescription>
            Characters, story, deliverables, deadline — whatever you have.
          </FieldDescription>
          <FieldError errors={[errors.message]} />
        </Field>
      </FieldGroup>

      {serverError ? (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {serverError}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="gradient"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2Icon className="animate-spin" />
            Sending brief…
          </>
        ) : (
          <>
            <SendIcon />
            Send project brief
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        No obligation. We reply within 24 hours, Monday to Friday.
      </p>
    </form>
  )
}
