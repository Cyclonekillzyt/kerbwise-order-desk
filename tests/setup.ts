import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// jsdom has no real dialog (and the API tests run without a DOM)
if (typeof HTMLDialogElement !== "undefined") HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
if (typeof HTMLDialogElement !== "undefined") HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event("close"));
};
