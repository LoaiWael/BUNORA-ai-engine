import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

export interface ComboboxFieldProps {
  items: readonly string[]
  value: string | null
  onValueChange: (value: string | null) => void
  placeholder: string
  emptyText?: string
  disabled?: boolean
  showClear?: boolean
  id?: string
  name?: string
  "aria-invalid"?: boolean
}

export function ComboboxField({
  items,
  value,
  onValueChange,
  placeholder,
  emptyText = "لا توجد نتائج مطابقة",
  disabled = false,
  showClear = false,
  id,
  name,
  "aria-invalid": ariaInvalid,
}: ComboboxFieldProps) {
  return (
    <Combobox
      items={items}
      value={value}
      onValueChange={(nextValue) => onValueChange(nextValue ?? null)}
      disabled={disabled}
    >
      <ComboboxInput
        id={id}
        name={name}
        placeholder={placeholder}
        disabled={disabled}
        showClear={showClear}
        aria-invalid={ariaInvalid}
        className="h-10 w-full rounded-xl bg-background text-xs font-medium"
      />
      <ComboboxContent className="z-50 rounded-xl border border-border">
        <ComboboxEmpty className="px-3 py-4 text-xs text-muted-foreground">
          {emptyText}
        </ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem
              key={item}
              value={item}
              className="py-2 text-xs font-medium"
            >
              <span className="truncate" dir="auto">
                {item}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
