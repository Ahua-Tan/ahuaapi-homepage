import { ref } from 'vue'

export function useCopy(label) {
  const content = ref(null)
  const status = ref('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(content.value.textContent)
      status.value = `${label}已复制。`
    } catch {
      const range = document.createRange()
      range.selectNodeContents(content.value)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      status.value = `已选中${label}，请手动复制。`
    }
  }
  return { content, status, copy }
}
