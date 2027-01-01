// Shows the wording that fits SELLING in catalog.js: data-when="selling" once sales are on, data-when="free" until then.
// The pages are written for "free", so there's nothing to change while it's off.
import { SELLING } from "./catalog.js";

if (SELLING) document.querySelectorAll("[data-when]").forEach((node) => { node.hidden = node.dataset.when !== "selling"; });
