import { Controller } from "@hotwired/stimulus"

// Submits the surrounding form when a control changes. Use instead of an
// inline onchange, which the Content-Security-Policy blocks.
export default class extends Controller {
  submit() {
    this.element.form?.requestSubmit()
  }
}
