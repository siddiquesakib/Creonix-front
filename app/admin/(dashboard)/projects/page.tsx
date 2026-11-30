"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { PlusIcon } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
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
import { Checkbox } from "@/components/ui/checkbox"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { getApiErrorMessage } from "@/lib/api/client"
import { createProject as createProjectRequest, listProjects } from "@/lib/api/projects"
import { listServices } from "@/lib/api/services"
import type { Project } from "@/lib/types"

const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  category: z.string().trim().min(1, "Category is required."),
  description: z.string().trim().min(1, "Description is required."),
  duration: z.coerce
    .number()
    .int("Duration must be a whole number.")
    .positive("Duration must be greater than 0."),
  isFeatured: z.boolean(),
  serviceId: z.string().min(1, "Choose a service."),
})

type ProjectFormValues = z.input<typeof projectSchema>
type ProjectFormOutput = z.output<typeof projectSchema>

const DEFAULT_VALUES: ProjectFormValues = {
  title: "",
  category: "",
  description: "",
  duration: 30,
  isFeatured: false,
  serviceId: "",
}

export default function AdminProjectsPage() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState("")
  const [lastCreated, setLastCreated] = useState<Project | null>(null)

  const projectsQuery = useQuery({
    queryKey: ["admin", "projects"],
    queryFn: () => listProjects(),
  })

  const servicesQuery = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => listServices(),
  })

  const form = useForm<ProjectFormValues, unknown, ProjectFormOutput>({
    resolver: zodResolver(projectSchema),
    defaultValues: DEFAULT_VALUES,
  })

  const createProject = useMutation({
    mutationFn: async ({
      values,
      image,
    }: {
      values: ProjectFormOutput
      image: File
    }) => {
      return createProjectRequest(image, {
        title: values.title,
        category: values.category,
        description: values.description,
        duration: Number(values.duration),
        isFeatured: values.isFeatured,
        serviceId: values.serviceId,
      })
    },
    onSuccess: (created) => {
      toast.success("Project created.")
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] })
      setLastCreated(created)
      form.reset(DEFAULT_VALUES)
      setFile(null)
      setFileError("")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  function onSubmit(values: ProjectFormOutput) {
    if (!file) {
      setFileError("An image is required.")
      return
    }

    if (!file.type.startsWith("image/")) {
      setFileError("The file must be an image.")
      return
    }

    setFileError("")
    createProject.mutate({ values, image: file })
  }

  const projects = projectsQuery.data ?? []
  const services = servicesQuery.data ?? []
  const errors = form.formState.errors

  const serviceOptions = services.map((service) => ({
    value: service.id,
    label: service.title,
  }))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Projects
          </h1>
          <p className="text-muted-foreground">
            Portfolio projects shown on the website.
          </p>
        </div>
        <Button type="button" onClick={() => setOpen(true)}>
          <PlusIcon />
          New project
        </Button>
      </div>

      {lastCreated ? (
        <Card className="overflow-hidden">
          <div className="grid sm:grid-cols-[14rem_1fr]">
            <div className="relative aspect-video w-full bg-muted sm:aspect-auto">
              <Image
                src={lastCreated.imageUrl}
                alt={lastCreated.title}
                fill
                sizes="(min-width: 640px) 14rem, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <CardHeader>
                <CardTitle>Recently created</CardTitle>
                <CardDescription>{lastCreated.title}</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary">{lastCreated.category}</Badge>
              </CardContent>
            </div>
          </div>
        </Card>
      ) : null}

      {projectsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-48 w-full" />
          ))}
        </div>
      ) : projectsQuery.isError ? (
        <p className="text-sm text-destructive">
          Could not load projects. {getApiErrorMessage(projectsQuery.error)}
        </p>
      ) : projects.length === 0 ? (
        <p className="text-muted-foreground">No projects yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden">
              <div className="relative aspect-video w-full bg-muted">
                <Image
                  src={project.imageUrl}
                  alt={project.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>{project.title}</CardTitle>
                <CardDescription>{project.category}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Badge variant="outline">{project.duration}s</Badge>
                {project.isFeatured ? (
                  <Badge variant="secondary">Featured</Badge>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>
              Upload an image and add the project details.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.title)}>
                <FieldLabel htmlFor="project-title">Title</FieldLabel>
                <Input
                  id="project-title"
                  aria-invalid={Boolean(errors.title)}
                  {...form.register("title")}
                />
                <FieldError errors={[errors.title]} />
              </Field>

              <Field data-invalid={Boolean(errors.category)}>
                <FieldLabel htmlFor="project-category">Category</FieldLabel>
                <Input
                  id="project-category"
                  aria-invalid={Boolean(errors.category)}
                  {...form.register("category")}
                />
                <FieldError errors={[errors.category]} />
              </Field>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="project-description">
                  Description
                </FieldLabel>
                <Textarea
                  id="project-description"
                  rows={4}
                  aria-invalid={Boolean(errors.description)}
                  {...form.register("description")}
                />
                <FieldError errors={[errors.description]} />
              </Field>

              <Field data-invalid={Boolean(errors.duration)}>
                <FieldLabel htmlFor="project-duration">
                  Duration (seconds)
                </FieldLabel>
                <Input
                  id="project-duration"
                  type="number"
                  min="1"
                  step="1"
                  aria-invalid={Boolean(errors.duration)}
                  {...form.register("duration")}
                />
                <FieldError errors={[errors.duration]} />
              </Field>

              <Field data-invalid={Boolean(errors.serviceId)}>
                <FieldLabel>Service</FieldLabel>
                <Controller
                  control={form.control}
                  name="serviceId"
                  render={({ field }) => (
                    <Select
                      value={field.value || null}
                      items={serviceOptions}
                      onValueChange={(value) =>
                        field.onChange((value as string) ?? "")
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {services.length === 0 ? (
                  <FieldDescription>
                    Create a service first, then add projects to it.
                  </FieldDescription>
                ) : null}
                <FieldError errors={[errors.serviceId]} />
              </Field>

              <Field data-invalid={Boolean(fileError)}>
                <FieldLabel htmlFor="project-image">Image</FieldLabel>
                <Input
                  id="project-image"
                  type="file"
                  accept="image/*"
                  aria-invalid={Boolean(fileError)}
                  onChange={(event) => {
                    const nextFile = event.target.files?.[0] ?? null
                    setFile(nextFile)
                    setFileError("")
                  }}
                />
                <FieldDescription>
                  {file ? file.name : "PNG, JPG, or WebP."}
                </FieldDescription>
                <FieldError errors={[{ message: fileError }]} />
              </Field>

              <Field orientation="horizontal">
                <Controller
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <Checkbox
                      id="project-featured"
                      checked={Boolean(field.value)}
                      onCheckedChange={(checked) => field.onChange(checked)}
                    />
                  )}
                />
                <FieldLabel htmlFor="project-featured">Featured</FieldLabel>
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createProject.isPending}>
                {createProject.isPending ? "Creating…" : "Create project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
