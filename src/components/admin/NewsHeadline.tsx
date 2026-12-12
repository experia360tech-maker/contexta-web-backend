'use client'

import { DefaultCell } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { NewBadge } from './NewBadge'

export default function NewsHeadline(props: DefaultCellComponentProps) {
  return (
    <>
      <NewBadge publishedAt={props.rowData.publishedAt} />
      <DefaultCell {...props} />
    </>
  )
}
