"use client"

import { ArrowRight, Bell, CircleCheck, Info, Layers, Search, Shield, Sparkles, TriangleAlert, Zap } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/design-system/ui/alert"
import { Badge } from "@/design-system/ui/badge"
import { Button } from "@/design-system/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/design-system/ui/card"
import { Checkbox } from "@/design-system/ui/checkbox"
import { Input } from "@/design-system/ui/input"
import { Label } from "@/design-system/ui/label"
import { Separator } from "@/design-system/ui/separator"
import { Switch } from "@/design-system/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/ui/tabs"
import { Textarea } from "@/design-system/ui/textarea"
import { Heading, Text } from "@/design-system/ui/typography"
import { FeatureItem, IconTile } from "@/design-system/layout/feature-item"
import { LinkCard } from "@/design-system/chat/link-card"

// A made-up website in lorem ipsum, built only from the design system: nav,
// hero, input, cards, a form, tabs, notices, pricing and a footer. For seeing
// colors and components on an ordinary page rather than on the site itself.
// The gray scale editor shows it in dark and light mode.

const features = [
  { icon: <Zap />, title: "Lorem ipsum", text: "Dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor." },
  { icon: <Shield />, title: "Dolor sit amet", text: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris." },
  { icon: <Layers />, title: "Consectetur", text: "Duis aute irure dolor in reprehenderit in voluptate velit esse." },
]

const plans = [
  { name: "Lorem", price: "0", text: "Excepteur sint occaecat cupidatat non proident.", cta: "Start free", variant: "secondary" as const },
  { name: "Ipsum", price: "19", text: "Sunt in culpa qui officia deserunt mollit anim.", cta: "Choose Ipsum", variant: "default" as const, badge: "Popular" },
  { name: "Dolor", price: "49", text: "Nemo enim ipsam voluptatem quia voluptas sit.", cta: "Contact us", variant: "outline" as const },
]

export function SamplePage() {
  return (
    <div className="min-h-screen text-foreground">
      {/* Nav */}
      <nav className="mx-auto flex h-16 max-w-page items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-heading">Lorem</span>
          <Badge variant="highlight" subtle>Beta</Badge>
        </div>
        <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <span>Product</span>
          <span>Pricing</span>
          <span>About</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">Log in</Button>
          <Button size="sm">Sign up</Button>
        </div>
      </nav>

      <main className="mx-auto flex max-w-page flex-col gap-24 px-6 pb-16">
        {/* Hero */}
        <section className="flex flex-col items-start gap-6 pt-16 md:pt-24">
          <Badge variant="secondary">
            <Sparkles className="h-3 w-3" /> New: lorem ipsum 2.0
          </Badge>
          <Heading as="h1" size="display" className="max-w-hero">
            Lorem ipsum dolor sit amet, consectetur adipiscing
          </Heading>
          <Text size="lg" className="max-w-hero">
            Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis{" "}
            <strong>nostrud exercitation</strong> ullamco laboris.
          </Text>
          <div className="flex w-full max-w-hero flex-col gap-2 sm:flex-row">
            <div className="relative grow">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle-foreground" />
              <Input placeholder="Search lorem ipsum" className="h-11 pl-9" />
            </div>
            <Button>
              Get started <ArrowRight />
            </Button>
          </div>
          <Text size="xs" tone="subtle">No credit card needed. Cancel anytime.</Text>
        </section>

        {/* Features */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <Heading size="title">Duis aute irure dolor</Heading>
            <Text tone="muted" className="max-w-hero">Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.</Text>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} variant="subtle">
                <CardHeader>
                  <IconTile>{f.icon}</IconTile>
                  <CardTitle>{f.title}</CardTitle>
                  <CardDescription>{f.text}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant="link" className="h-auto px-0">Read more</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        {/* Form and tabs */}
        <section className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Contact lorem</CardTitle>
              <CardDescription>Ut enim ad minima veniam, quis nostrum exercitationem.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="sample-name">Name</Label>
                <Input id="sample-name" placeholder="Lorem Ipsum" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="sample-message">Message</Label>
                <Textarea id="sample-message" placeholder="Dolor sit amet…" />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="sample-terms" defaultChecked />
                <Label htmlFor="sample-terms">Accept lorem and ipsum</Label>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sample-news">Send me the newsletter</Label>
                <Switch id="sample-news" />
              </div>
            </CardContent>
            <CardFooter className="gap-2">
              <Button>Send</Button>
              <Button variant="ghost">Cancel</Button>
            </CardFooter>
          </Card>

          <div className="flex flex-col gap-4">
            <Tabs defaultValue="one">
              <TabsList>
                <TabsTrigger value="one">Overview</TabsTrigger>
                <TabsTrigger value="two">Details</TabsTrigger>
                <TabsTrigger value="three">Reviews</TabsTrigger>
              </TabsList>
              <TabsContent value="one" className="flex flex-col gap-4 pt-4">
                <FeatureItem icon={<Bell />} title="Nemo enim ipsam" description="Quia voluptas sit aspernatur aut odit aut fugit." />
                <FeatureItem icon={<Layers />} title="Neque porro quisquam" description="Est qui dolorem ipsum quia dolor sit amet." />
              </TabsContent>
              <TabsContent value="two" className="pt-4">
                <Text>Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse.</Text>
              </TabsContent>
              <TabsContent value="three" className="pt-4">
                <Text>At vero eos et accusamus et iusto odio dignissimos.</Text>
              </TabsContent>
            </Tabs>
            <Alert>
              <Bell />
              <AlertTitle>Lorem notice</AlertTitle>
              <AlertDescription>Temporibus autem quibusdam et aut officiis debitis.</AlertDescription>
            </Alert>
            <Alert variant="highlight">
              <Sparkles />
              <AlertTitle>Ipsum is listening</AlertTitle>
              <AlertDescription>Itaque earum rerum hic tenetur a sapiente delectus.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <AlertTitle>Dolor went wrong</AlertTitle>
              <AlertDescription>Nam libero tempore, cum soluta nobis est eligendi.</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <TriangleAlert />
              <AlertTitle>Sit amet needs care</AlertTitle>
              <AlertDescription>Omnis voluptas assumenda est, omnis dolor repellendus.</AlertDescription>
            </Alert>
            <Alert variant="info">
              <Info />
              <AlertTitle>Consectetur, worth knowing</AlertTitle>
              <AlertDescription>Et harum quidem rerum facilis est et expedita distinctio.</AlertDescription>
            </Alert>
            <Alert variant="success">
              <CircleCheck />
              <AlertTitle>Adipiscing is done</AlertTitle>
              <AlertDescription>Nam libero tempore, cum soluta nobis est eligendi optio.</AlertDescription>
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Badge variant="destructive">Error</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="destructive" subtle>Error</Badge>
              <Badge variant="warning" subtle>Warning</Badge>
              <Badge variant="info" subtle>Info</Badge>
              <Badge variant="success" subtle>Success</Badge>
            </div>
            <LinkCard href="https://example.com" target="_blank" rel="noopener noreferrer" title="Example link" description="Ut aut reiciendis voluptatibus maiores" meta="example.com" icon="📁" />
          </div>
        </section>

        {/* Pricing */}
        <section className="flex flex-col gap-8">
          <Heading size="title">Simple lorem pricing</Heading>
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <Card key={p.name} variant={p.badge ? "default" : "subtle"} className={p.badge ? "border-primary" : undefined}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{p.name}</CardTitle>
                    {p.badge && <Badge>{p.badge}</Badge>}
                  </div>
                  <Heading as="p" size="title">
                    {p.price} € <span className="text-sm font-normal text-subtle-foreground">/ month</span>
                  </Heading>
                  <CardDescription>{p.text}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant={p.variant} className="w-full">{p.cta}</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-page flex-col gap-6 px-6 py-10 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2">
            <span className="font-semibold text-heading">Lorem</span>
            <Text size="sm" tone="subtle" className="max-w-xs">Sed ut perspiciatis unde omnis iste natus error sit voluptatem.</Text>
          </div>
          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-heading">Product</span>
              <span className="text-muted-foreground">Features</span>
              <span className="text-muted-foreground">Pricing</span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-heading">Company</span>
              <span className="text-muted-foreground">About</span>
              <span className="text-muted-foreground">Contact</span>
            </div>
          </div>
        </div>
        <Separator />
        <Text size="xs" tone="subtle" className="mx-auto max-w-page px-6 py-4">© Lorem Ipsum. All rights reserved.</Text>
      </footer>
    </div>
  )
}
