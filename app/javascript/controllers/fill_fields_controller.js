import { Controller } from "@hotwired/stimulus"

// Fills form fields by id from a { "field-id": "value" } map. Use instead of
// an inline onclick, which the Content-Security-Policy blocks.
export default class extends Controller {
  static values = { fields: Object }

  fill() {
    for (const [id, value] of Object.entries(this.fieldsValue)) {
      const field = document.getElementById(id)
      if (field) field.value = value
    }
  }
}
