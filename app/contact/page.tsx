import { getContent } from "@/lib/content"
import ContactForm from "./ContactForm"

export default async function Contact() {
  const { contact } = await getContent()

  return <ContactForm contact={contact} />
}
