import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | SalaryCalc",
  description: "Learn how SalaryCalc handles your information.",
};

const sections = [
  {
    title: "Calculations and saved history",
    body: "Estimates run in your browser. When you choose Save calculation, SalaryCalc stores the inputs, estimated result, tax rule version, timestamp, and any note in your private history. You can delete individual saved estimates from that history.",
  },
  {
    title: "Links to a result",
    body: "Copy link puts your calculation inputs inside the link, after the # sign. Browsers do not send that part to SalaryCalc or any other server. Anyone who receives the link can see the amounts. Notes are never included.",
  },
  {
    title: "Anonymous visitor count",
    body: "The footer's live visitor count uses a temporary connection identifier to count active sessions. It is not intended to identify you and is removed when the connection ends.",
  },
  {
    title: "Accounts and security",
    body: "Accounts use an email address and a salted password hash. A session cookie keeps you signed in. Short-lived rate-limit records help protect accounts and the service. Calculator inputs do not require bank details, tax identification numbers, or payment information.",
  },
  {
    title: "External websites",
    body: "Links to tax authorities and other external websites are provided for reference. Their privacy practices are governed by their own policies, not this one.",
  },
  {
    title: "Changes to this policy",
    body: "If this policy changes, the updated version will be published on this page with a revised effective date.",
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPage eyebrow="Privacy" title="Your information," accent="kept simple." effective="December 31, 2026" sections={sections}
      intro="Use the calculator without an account, or sign in to keep a private calculation history." />
  );
}
