import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What SalaryCalc stores, what stays in your browser, and how to download or delete your data.",
};

const sections = [
  {
    title: "Calculations and saved history",
    body: "Estimates run in your browser. When you choose Save calculation, SalaryCalc stores the inputs, estimated result, tax rule version, timestamp, and any note in your private history. You can delete individual saved estimates from that history. They are stored in a Supabase database in the United States, and the site runs on Render, also in the United States.",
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
    body: "Accounts use a username, an email address and a password. Your username is shown only to you. Supabase handles sign-in and stores the password only in hashed form. Brevo delivers the emails that confirm your address and reset your password. Neither email contains salary details. A session cookie keeps you signed in for up to eight hours. Short-lived rate-limit records help protect accounts and the service. Calculator inputs do not require bank details, tax identification numbers, or payment information.",
  },
  {
    title: "Contact form",
    body: "When you send a message from the Contact page, Brevo delivers your name, email address and message to our inbox so that we can reply. SalaryCalc does not keep a copy in its database.",
  },
  {
    title: "Your data and your choices",
    body: "When you are signed in, the Account page lets you download everything saved in your account as a JSON file, or delete the account. Deleting it removes your sign-in and all saved calculations at once and cannot be undone. Database backups kept by our hosting provider may hold a copy until they expire.",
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
    <PolicyPage title="Your information, kept simple." effective="December 31, 2026" sections={sections}
      intro="Use the calculator without an account, or sign in to keep a private calculation history." />
  );
}
