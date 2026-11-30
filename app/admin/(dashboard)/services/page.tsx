"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { PlusIcon, XIcon } from "lucide-react"
import { useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { getApiErrorMessage } from "@/lib/api/client"
import { createService as createServiceRequest, listServices } from "@/lib/api/services"
import {
  PRICING_TYPES,
  type CreateServiceBody,
  type PricingType,
} from "@/lib/types"

const stringArraySchema = z
  .array(z.object({ value: z.string().trim().min(1, "This field is required.") }))
  .min(1, "Add at least one item.")

const pricingTierSchema = z.object({
  type: z.enum(PRICING_TYPES),
  prices: z.coerce
    .number()
    .positive("Price must be greater than 0.")
    .max(99999999.99, "Price exceeds the maximum allowed value."),
  description: z.string().trim().min(1, "Description is required."),
  deliveryTime: z.coerce
    .number()
    .int("Delivery time must be a whole number.")
    .positive("Delivery time must be at least 1 day."),
  revision: z.coerce
    .number()
    .int("Revision must be a whole number.")
    .min(-1, "Revision must be -1 or greater."),
})

const serviceSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  subTitle: z.string().trim().min(1, "Subtitle is required."),
  description: z.string().trim().min(1, "Description is required."),
  whatsIncluded: stringArraySchema,
  projectExamples: stringArraySchema,
  pricing: z
    .array(pricingTierSchema)
    .min(1, "At least one pricing tier is required.")
    .refine(
      (items) => new Set(items.map((item) => item.type)).size === items.length,
      "Pricing tier types must be unique.",
    ),
})

type ServiceFormValues = z.input<typeof serviceSchema>
type ServiceFormOutput = z.output<typeof serviceSchema>

const DEFAULT_VALUES: ServiceFormValues = {
  title: "",
  subTitle: "",
  description: "",
  whatsIncluded: [{ value: "" }],
  projectExamples: [{ value: "" }],
  pricing: PRICING_TYPES.map((type) => ({
    type,
    prices: 0,
    description: "",
    deliveryTime: 1,
    revision: 0,
  })),
}

function tierLabel(type: PricingType) {
  return type.charAt(0) + type.slice(1).toLowerCase()
}

export default function AdminServicesPage() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const servicesQuery = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => listServices(),
  })

  const form = useForm<ServiceFormValues, unknown, ServiceFormOutput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: DEFAULT_VALUES,
  })

  const inclusions = useFieldArray({
    control: form.control,
    name: "whatsIncluded",
  })
  const examples = useFieldArray({
    control: form.control,
    name: "projectExamples",
  })

  const createService = useMutation({
    mutationFn: async (values: ServiceFormOutput) => {
      const payload: CreateServiceBody = {
        title: values.title,
        subTitle: values.subTitle,
        description: values.description,
        whatsIncluded: values.whatsIncluded.map((item) => item.value),
        projectExamples: values.projectExamples.map((item) => item.value),
        pricing: values.pricing.map((tier) => ({
          type: tier.type,
          prices: tier.prices,
          description: tier.description,
          deliveryTime: tier.deliveryTime,
          revision: tier.revision,
        })),
      }

      return createServiceRequest(payload)
    },
    onSuccess: () => {
      toast.success("Service created.")
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] })
      form.reset(DEFAULT_VALUES)
      setOpen(false)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const services = servicesQuery.data ?? []
  const errors = form.formState.errors

  const inclusionsMessage =
    errors.whatsIncluded?.message ?? errors.whatsIncluded?.root?.message
  const examplesMessage =
    errors.projectExamples?.message ?? errors.projectExamples?.root?.message

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Services
          </h1>
          <p className="text-muted-foreground">
            Manage the services shown on the website.
          </p>
        </div>
        <Button type="button" onClick={() => setOpen(true)}>
          <PlusIcon />
          New service
        </Button>
      </div>

      {servicesQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 w-full" />
          ))}
        </div>
      ) : servicesQuery.isError ? (
        <p className="text-sm text-destructive">
          Could not load services. {getApiErrorMessage(servicesQuery.error)}
        </p>
      ) : services.length === 0 ? (
        <p className="text-muted-foreground">No services yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Card key={service.id}>
              <CardHeader>
                <CardTitle>{service.title}</CardTitle>
                <CardDescription>{service.subTitle}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Badge variant="outline">
                  {service.whatsIncluded.length} inclusions
                </Badge>
                <Badge variant="outline">
                  {service.projectExamples.length} examples
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create service</DialogTitle>
            <DialogDescription>
              Add a new service with the three pricing tiers.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit((values) => createService.mutate(values))}
            className="space-y-6"
            noValidate
          >
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.title)}>
                <FieldLabel htmlFor="service-title">Title</FieldLabel>
                <Input
                  id="service-title"
                  aria-invalid={Boolean(errors.title)}
                  {...form.register("title")}
                />
                <FieldError errors={[errors.title]} />
              </Field>

              <Field data-invalid={Boolean(errors.subTitle)}>
                <FieldLabel htmlFor="service-subtitle">Subtitle</FieldLabel>
                <Input
                  id="service-subtitle"
                  aria-invalid={Boolean(errors.subTitle)}
                  {...form.register("subTitle")}
                />
                <FieldError errors={[errors.subTitle]} />
              </Field>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="service-description">
                  Description
                </FieldLabel>
                <Textarea
                  id="service-description"
                  rows={4}
                  aria-invalid={Boolean(errors.description)}
                  {...form.register("description")}
                />
                <FieldError errors={[errors.description]} />
              </Field>
            </FieldGroup>

            <div className="space-y-2">
              <p className="text-sm font-medium">What&apos;s included</p>
              {inclusions.fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="e.g. Weekly progress updates"
                      aria-invalid={Boolean(
                        errors.whatsIncluded?.[index]?.value,
                      )}
                      {...form.register(`whatsIncluded.${index}.value`)}
                    />
                    <FieldError
                      errors={[errors.whatsIncluded?.[index]?.value]}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={inclusions.fields.length === 1}
                    onClick={() => inclusions.remove(index)}
                  >
                    <XIcon />
                    <span className="sr-only">Remove inclusion</span>
                  </Button>
                </div>
              ))}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => inclusions.append({ value: "" })}
                >
                  <PlusIcon />
                  Add inclusion
                </Button>
                <FieldError errors={[{ message: inclusionsMessage }]} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Project examples</p>
              {examples.fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="e.g. Marketing site redesign"
                      aria-invalid={Boolean(
                        errors.projectExamples?.[index]?.value,
                      )}
                      {...form.register(`projectExamples.${index}.value`)}
                    />
                    <FieldError
                      errors={[errors.projectExamples?.[index]?.value]}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={examples.fields.length === 1}
                    onClick={() => examples.remove(index)}
                  >
                    <XIcon />
                    <span className="sr-only">Remove example</span>
                  </Button>
                </div>
              ))}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => examples.append({ value: "" })}
                >
                  <PlusIcon />
                  Add example
                </Button>
                <FieldError errors={[{ message: examplesMessage }]} />
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium">Pricing tiers</p>
              {PRICING_TYPES.map((type, index) => (
                <Card key={type} className="p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <Badge variant="secondary">{tierLabel(type)}</Badge>
                    <span className="text-xs text-muted-foreground">
                      Revision -1 means unlimited
                    </span>
                  </div>

                  <input
                    type="hidden"
                    defaultValue={type}
                    {...form.register(`pricing.${index}.type`)}
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      data-invalid={Boolean(errors.pricing?.[index]?.prices)}
                    >
                      <FieldLabel htmlFor={`pricing-price-${index}`}>
                        Price
                      </FieldLabel>
                      <Input
                        id={`pricing-price-${index}`}
                        type="number"
                        step="0.01"
                        min="0.01"
                        aria-invalid={Boolean(
                          errors.pricing?.[index]?.prices,
                        )}
                        {...form.register(`pricing.${index}.prices`)}
                      />
                      <FieldError
                        errors={[errors.pricing?.[index]?.prices]}
                      />
                    </Field>

                    <Field
                      data-invalid={Boolean(
                        errors.pricing?.[index]?.deliveryTime,
                      )}
                    >
                      <FieldLabel htmlFor={`pricing-delivery-${index}`}>
                        Delivery time (days)
                      </FieldLabel>
                      <Input
                        id={`pricing-delivery-${index}`}
                        type="number"
                        min="1"
                        step="1"
                        aria-invalid={Boolean(
                          errors.pricing?.[index]?.deliveryTime,
                        )}
                        {...form.register(`pricing.${index}.deliveryTime`)}
                      />
                      <FieldError
                        errors={[errors.pricing?.[index]?.deliveryTime]}
                      />
                    </Field>

                    <Field
                      data-invalid={Boolean(
                        errors.pricing?.[index]?.description,
                      )}
                    >
                      <FieldLabel htmlFor={`pricing-description-${index}`}>
                        Description
                      </FieldLabel>
                      <Input
                        id={`pricing-description-${index}`}
                        aria-invalid={Boolean(
                          errors.pricing?.[index]?.description,
                        )}
                        {...form.register(`pricing.${index}.description`)}
                      />
                      <FieldError
                        errors={[errors.pricing?.[index]?.description]}
                      />
                    </Field>

                    <Field
                      data-invalid={Boolean(errors.pricing?.[index]?.revision)}
                    >
                      <FieldLabel htmlFor={`pricing-revision-${index}`}>
                        Revisions
                      </FieldLabel>
                      <Input
                        id={`pricing-revision-${index}`}
                        type="number"
                        min="-1"
                        step="1"
                        aria-invalid={Boolean(
                          errors.pricing?.[index]?.revision,
                        )}
                        {...form.register(`pricing.${index}.revision`)}
                      />
                      <FieldError
                        errors={[errors.pricing?.[index]?.revision]}
                      />
                    </Field>
                  </div>
                </Card>
              ))}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createService.isPending}>
                {createService.isPending ? "Creating…" : "Create service"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
