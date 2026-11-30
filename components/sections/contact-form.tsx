"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2Icon, Loader2Icon, SendIcon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { createContact } from "@/lib/api/contacts"
import { getApiErrorMessage } from "@/lib/api/client"

const contactSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name."),
  email: z.string().trim().email("Enter a valid email address."),
  subject: z.string().trim().max(120, "Keep the subject under 120 characters.").optional(),
  message: z
    .string()
    .trim()
    .min(20, "A little more detail helps us reply well (20+ characters).")
    .max(4000, "That message is a bit long — 4000 characters max."),
})

type ContactValues = z.infer<typeof contactSchema>

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState("")

  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  })

  async function onSubmit(values: ContactValues) {
    setIsSubmitting(true)
    setServerError("")

    try {
      await createContact({
        name: values.name,
        email: values.email,
        subject: values.subject?.trim() || undefined,
        message: values.message,
      })
      toast.success("Message sent — we'll reply within 24 hours.")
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

  if (sent) {
    return (
      <div className="glass flex flex-col items-center justify-center rounded-3xl p-10 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
          <CheckCircle2Icon className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-semibold">Message received</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Thanks for reaching out. We&apos;ll reply within 24 hours with next steps
          and a creative direction.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => setSent(false)}
        >
          Send another message
        </Button>
      </div>
    )
  }

  const errors = form.formState.errors

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="glass space-y-5 rounded-3xl p-6 sm:p-8"
      noValidate
    >
      <div>
        <h2 className="font-heading text-xl font-semibold">Tell us about the project</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A few lines are enough. We&apos;ll take it from there.
        </p>
      </div>

      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="contact-name">Name</FieldLabel>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="Jane Doe"
              aria-invalid={Boolean(errors.name)}
              {...form.register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="contact-email">Email</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="jane@studio.com"
              aria-invalid={Boolean(errors.email)}
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.subject)}>
          <FieldLabel htmlFor="contact-subject">Subject (optional)</FieldLabel>
          <Input
            id="contact-subject"
            placeholder="Brand film for a product launch"
            aria-invalid={Boolean(errors.subject)}
            {...form.register("subject")}
          />
          <FieldError errors={[errors.subject]} />
        </Field>

        <Field data-invalid={Boolean(errors.message)}>
          <FieldLabel htmlFor="contact-message">Message</FieldLabel>
          <Textarea
            id="contact-message"
            rows={6}
            placeholder="What are you making, who is it for, and when do you need it?"
            aria-invalid={Boolean(errors.message)}
            {...form.register("message")}
          />
          <FieldError errors={[errors.message]} />
        </Field>
      </FieldGroup>

      {serverError ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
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
            Sending…
          </>
        ) : (
          <>
            <SendIcon />
            Send message
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        We reply within 24 hours, Monday to Friday.
      </p>
    </form>
  )
}
