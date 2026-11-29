"use client";

import { useEffect, type RefObject } from "react";

/**
 * After a submit comes back with errors, move focus to the first field marked invalid in the form, so keyboard and
 * screen-reader users land on what to fix (UX register U7; GOV.UK validation pattern). `errors` is the state the
 * server action returned: a new object after every submit, so the same error twice still moves focus.
 */
export function useFocusFirstError(form: RefObject<HTMLFormElement | null>, errors: object | null | undefined): void {
  useEffect(() => {
    if (!errors || Object.keys(errors).length === 0) {
      return;
    }
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors, form]);
}
