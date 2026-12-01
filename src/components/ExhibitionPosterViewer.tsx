import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog'

export default function ExhibitionPosterViewer({ title, description, image, children }: {
  title: string
  description: string
  image: string
  children: ReactNode
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="w-fit max-w-[96vw] gap-0 border-0 bg-[#171716] p-0 text-white sm:rounded-none [&>button]:right-2 [&>button]:top-2 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-black/80 [&>button]:text-white [&>button]:opacity-100">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <img src={image} alt={description} className="block h-auto max-h-[92dvh] w-auto max-w-[96vw] object-contain" />
      </DialogContent>
    </Dialog>
  )
}
