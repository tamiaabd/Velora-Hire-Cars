"use client";

import * as React from "react";
import { CarFront, CreditCard, Info, Moon, Plane, Sun } from "lucide-react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  FieldMessage,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Surface,
  Switch,
  Textarea,
  Tooltip,
} from "../primitives";
import {
  ChoiceCard,
  FareDisplay,
  Notice,
  SectionHeading,
  SegmentedControl,
  ThemeSelector,
} from "../components";
import {
  BookingSection,
  FormErrorSummary,
  RoutePreview,
  StatusPanel,
  TripSummary,
} from "../patterns";
import { BookingLayout, MarketingContainer } from "../layouts";

function Specimen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-[var(--ds-color-border)] pt-8">
      <h2 className="font-[family-name:var(--ds-font-display)] text-2xl font-medium">{title}</h2>
      {children}
    </section>
  );
}

export function DesignSystemShowcase() {
  const [selectedVehicle, setSelectedVehicle] = React.useState("premium");
  const [checked, setChecked] = React.useState(true);
  const [switchOn, setSwitchOn] = React.useState(false);
  const [journeyType, setJourneyType] = React.useState<"now" | "later">("now");

  return (
    <div className="py-12 sm:py-16">
      <MarketingContainer>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Development preview"
            level={1}
            title="Silver Horizon design system"
            description="An inert gallery of public components, states, themes, and responsive patterns."
          />
          <ThemeSelector />
        </div>

        <div className="mt-12 grid gap-10">
          <Specimen title="Buttons and actions">
            <div className="flex flex-wrap gap-3">
              {(["primary", "secondary", "outline", "ghost", "quiet", "danger"] as const).map(
                (variant) => (
                  <Button key={variant} variant={variant}>
                    {variant}
                  </Button>
                ),
              )}
              <Button loading loadingLabel="Submitting" />
              <Button disabled>Disabled</Button>
            </div>
          </Specimen>

          <Specimen title="Fields and validation">
            <Surface className="grid max-w-2xl gap-5">
              <div className="grid gap-2">
                <Label htmlFor="showcase-name" required>Name</Label>
                <Input id="showcase-name" placeholder="Passenger name" />
                <FieldMessage>Use the name the driver should ask for.</FieldMessage>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="showcase-email">Email</Label>
                <Input id="showcase-email" type="email" defaultValue="not-an-email" invalid aria-describedby="showcase-email-error" />
                <FieldMessage id="showcase-email-error" tone="error" showIcon>Enter a valid email address.</FieldMessage>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="showcase-notes">Driver instructions</Label>
                <Textarea id="showcase-notes" placeholder="Optional pickup details" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="showcase-select">Terminal</Label>
                <Select defaultValue="t1">
                  <SelectTrigger id="showcase-select"><SelectValue placeholder="Choose terminal" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="t1">Terminal 1</SelectItem>
                    <SelectItem value="t2">Terminal 2</SelectItem>
                    <SelectItem value="t3">Terminal 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
                  <Checkbox checked={checked} onCheckedChange={(value) => setChecked(value === true)} />
                  Baby seat required
                </label>
                <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
                  <Switch checked={switchOn} onCheckedChange={setSwitchOn} />
                  Request fixed fare
                </label>
              </div>
            </Surface>
          </Specimen>

          <Specimen title="Selections">
            <SegmentedControl
              label="Journey time"
              value={journeyType}
              onValueChange={setJourneyType}
              options={[
                { value: "now", label: "Now", icon: <Sun aria-hidden className="h-4 w-4" /> },
                { value: "later", label: "Later", icon: <Moon aria-hidden className="h-4 w-4" /> },
              ]}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <ChoiceCard
                title="Premium"
                description="For up to four passengers. Subject to dispatch confirmation."
                meta="Selected"
                icon={<CarFront className="h-5 w-5" />}
                selected={selectedVehicle === "premium"}
                onSelect={() => setSelectedVehicle("premium")}
              />
              <ChoiceCard
                title="Airport transfer"
                description="Add terminal and flight details when relevant."
                icon={<Plane className="h-5 w-5" />}
                selected={selectedVehicle === "airport"}
                onSelect={() => setSelectedVehicle("airport")}
              />
              <ChoiceCard
                title="Online payment"
                description="Availability depends on the journey date."
                icon={<CreditCard className="h-5 w-5" />}
                disabled
              />
            </div>
          </Specimen>

          <Specimen title="Notices and status">
            <div className="grid gap-3 md:grid-cols-2">
              <Notice title="Manual address" tone="warning">Dispatch will confirm this location after submission.</Notice>
              <Notice title="Route ready" tone="success">Your journey estimate is ready to review.</Notice>
              <Notice title="Useful detail" tone="info">The confirmed fare is calculated when the request is sent.</Notice>
              <Notice title="Needs attention" tone="danger">Choose another payment method for this journey date.</Notice>
            </div>
            <StatusPanel
              tone="pending"
              title="Dispatch confirmation pending"
              description="Your request has been received. Keep this page open for live updates."
              details={[
                { label: "Reference", value: "NST-2048" },
                { label: "Payment", value: "Pay driver" },
              ]}
            />
          </Specimen>

          <Specimen title="Route and fare">
            <div className="grid gap-5 lg:grid-cols-2">
              <Surface>
                <RoutePreview
                  origin="Sydney Airport T1"
                  destination="Sydney CBD"
                  stops={[{ id: "stop-1", label: "Mascot NSW" }]}
                  state="ready"
                  distance="14.8 km"
                  duration="24 min"
                />
              </Surface>
              <Surface><FareDisplay state="estimate" value="$72.40" detail="Final fare is confirmed after submission." /></Surface>
            </div>
          </Specimen>

          <Specimen title="Dialogs and tooltips">
            <div className="flex flex-wrap gap-3">
              <Dialog>
                <DialogTrigger asChild><Button variant="outline">Open dialog</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cancel this request?</DialogTitle>
                    <DialogDescription>Dispatch will no longer arrange a vehicle for this journey.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild><Button variant="ghost">Keep request</Button></DialogClose>
                    <Button variant="danger">Cancel request</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Tooltip content="Estimates may change when dispatch confirms your route.">
                <Button variant="ghost"><Info aria-hidden className="h-4 w-4" /> Fare information</Button>
              </Tooltip>
            </div>
          </Specimen>

          <Specimen title="Booking layout">
            <BookingLayout
              className="rounded-[var(--ds-radius-xl)] border border-[var(--ds-color-border)] bg-[var(--ds-color-canvas-subtle)] px-2"
              errors={
                <FormErrorSummary issues={[{ targetId: "gallery-pickup", message: "Add a pickup location." }]} />
              }
              composer={
                <BookingSection id="gallery-journey" title="Journey" status="error">
                  <div id="gallery-pickup" tabIndex={-1} className="grid gap-2 outline-none">
                    <Label>Pickup</Label>
                    <Input invalid placeholder="Enter pickup" />
                  </div>
                </BookingSection>
              }
              itinerary={
                <TripSummary
                  sticky={false}
                  route={{ origin: "Add pickup", destination: "Add destination", state: "idle" }}
                  fare={{ state: "empty" }}
                />
              }
            />
          </Specimen>
        </div>
      </MarketingContainer>
    </div>
  );
}
