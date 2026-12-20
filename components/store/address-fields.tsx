import { Field, Input } from "@/components/ui/input";
import type { Address } from "@/lib/types";

export function AddressFields({ prefix = "", defaults, withContact = true }: { prefix?: string; defaults?: Partial<Address> | null; withContact?: boolean }) {
  const id = (k: string) => `${prefix}${k}`;
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {withContact ? (
        <>
          <Field label="Full name" htmlFor={id("fullName")}>
            <Input id={id("fullName")} name={id("fullName")} autoComplete="name" required defaultValue={defaults?.fullName} />
          </Field>
          <Field label="Phone" htmlFor={id("phone")}>
            <Input id={id("phone")} name={id("phone")} type="tel" autoComplete="tel" required defaultValue={defaults?.phone} />
          </Field>
        </>
      ) : null}
      <div className="sm:col-span-2">
        <Field label="Address" htmlFor={id("line1")}>
          <Input id={id("line1")} name={id("line1")} autoComplete="address-line1" required={withContact} defaultValue={defaults?.line1} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Apartment, area (optional)" htmlFor={id("line2")}>
          <Input id={id("line2")} name={id("line2")} autoComplete="address-line2" defaultValue={defaults?.line2} />
        </Field>
      </div>
      <Field label="City" htmlFor={id("city")}>
        <Input id={id("city")} name={id("city")} autoComplete="address-level2" required={withContact} defaultValue={defaults?.city} />
      </Field>
      <Field label="Province" htmlFor={id("province")}>
        <Input id={id("province")} name={id("province")} autoComplete="address-level1" defaultValue={defaults?.province} />
      </Field>
      <Field label="Postal code" htmlFor={id("postalCode")}>
        <Input id={id("postalCode")} name={id("postalCode")} autoComplete="postal-code" defaultValue={defaults?.postalCode} />
      </Field>
    </div>
  );
}
