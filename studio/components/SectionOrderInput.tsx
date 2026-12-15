import {useMemo, useState} from 'react'
import {set, type ArrayOfObjectsInputProps} from 'sanity'
import {Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {defaultOrder, homeSections, menuName, sectionIcon} from '../schemaTypes/homeSectionsList'

type Row = {_key: string; _type: 'homeSection'; section: string; hidden: boolean}

const newKey = () => Math.random().toString(36).slice(2, 10)
const titleOf = (v: string) => homeSections.find((s) => s.value === v)?.title || v

/** Mueve un elemento de una posición a otra (devuelve una lista nueva). */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list
  const next = list.slice()
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it)
  return next
}

/**
 * Orden de las secciones del inicio.
 * Se puede cambiar de 3 formas: arrastrando la fila (⋮⋮), con las flechas ▲ ▼ o con «Ocultar».
 * Las flechas funcionan siempre (también en celular o si el navegador no deja arrastrar).
 * Si falta alguna sección en la lista guardada, aquí aparece al final (así lo hace también el sitio).
 */
export function SectionOrderInput(props: ArrayOfObjectsInputProps) {
  const {value, onChange, readOnly} = props
  const [dragFrom, setDragFrom] = useState<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)

  const rows: Row[] = useMemo(() => {
    const seen = new Set<string>()
    const out: Row[] = []
    for (const it of (value as any[]) || []) {
      if (!it?.section || seen.has(it.section) || !defaultOrder.includes(it.section)) continue
      seen.add(it.section)
      out.push({_key: it._key || newKey(), _type: 'homeSection', section: it.section, hidden: !!it.hidden})
    }
    for (const s of defaultOrder) if (!seen.has(s)) out.push({_key: newKey(), _type: 'homeSection', section: s, hidden: false})
    return out
  }, [value])

  const save = (next: Row[]) => onChange(set(next))
  const move = (from: number, to: number) => save(moveItem(rows, from, to))
  const toggle = (i: number) => save(rows.map((r, n) => (n === i ? {...r, hidden: !r.hidden} : r)))
  const reset = () => save(defaultOrder.map((s) => ({_key: newKey(), _type: 'homeSection' as const, section: s, hidden: false})))

  return (
    <Stack space={2}>
      <Card padding={3} radius={2} tone="primary" border>
        <Text size={1}>
          Cambia el orden con las flechas <b>▲ ▼</b> o arrastrando la fila por <b>⋮⋮</b>. Después pulsa <b>Publicar</b> (abajo a la derecha): sin publicar, el sitio no cambia.
          La portada siempre va primero.
        </Text>
      </Card>

      {rows.map((r, i) => (
        <Card
          key={r._key}
          border
          radius={2}
          padding={2}
          tone={dragOver === i && dragFrom !== null && dragFrom !== i ? 'primary' : r.hidden ? 'transparent' : 'default'}
          style={{opacity: dragFrom === i ? 0.45 : r.hidden ? 0.65 : 1}}
          draggable={!readOnly}
          onDragStart={(e: any) => {
            setDragFrom(i)
            try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)) } catch { /* nada */ }
          }}
          onDragOver={(e: any) => { if (dragFrom !== null) { e.preventDefault(); setDragOver(i) } }}
          onDrop={(e: any) => {
            e.preventDefault()
            if (dragFrom !== null) move(dragFrom, i)
            setDragFrom(null)
            setDragOver(null)
          }}
          onDragEnd={() => { setDragFrom(null); setDragOver(null) }}
        >
          <Flex align="center" gap={3}>
            <Box style={{cursor: readOnly ? 'default' : 'grab', fontSize: 18, lineHeight: 1, opacity: 0.6, userSelect: 'none'}} title="Arrastra para mover">⋮⋮</Box>
            <Box style={{fontSize: 22, width: 30, textAlign: 'center'}}>{r.hidden ? '🚫' : sectionIcon[r.section] || '📄'}</Box>
            <Box flex={1}>
              <Text weight="semibold" size={1}>{i + 1}. {titleOf(r.section)}</Text>
              <Box marginTop={1}>
                <Text size={0} muted>
                  {r.hidden ? 'Oculta en el sitio' : 'Visible'} · {menuName[r.section] ? `En el menú: ${menuName[r.section]}` : 'Sin enlace en el menú'}
                </Text>
              </Box>
            </Box>
            <Flex gap={1}>
              <Button mode="ghost" text="▲" title="Subir" padding={2} disabled={readOnly || i === 0} onClick={() => move(i, i - 1)} />
              <Button mode="ghost" text="▼" title="Bajar" padding={2} disabled={readOnly || i === rows.length - 1} onClick={() => move(i, i + 1)} />
              <Button
                mode="ghost"
                tone={r.hidden ? 'positive' : 'caution'}
                text={r.hidden ? 'Mostrar' : 'Ocultar'}
                fontSize={1}
                padding={2}
                disabled={readOnly}
                onClick={() => toggle(i)}
              />
            </Flex>
          </Flex>
        </Card>
      ))}

      <Flex justify="flex-end">
        <Button mode="bleed" fontSize={1} text="Volver al orden de fábrica" disabled={readOnly} onClick={reset} />
      </Flex>
    </Stack>
  )
}
