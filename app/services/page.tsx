import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { LineArrow } from "../../components/LineArrow";
import { TradePhoto } from "../../components/TradePhoto";
import { offers, primaryCta } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createOfferServiceId,
  createOfferServiceNode,
  createPageBreadcrumbItems,
  createPageStructuredData,
  referenceNode,
  siteUrl
} from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Services for Northwest Indiana and Chicagoland",
  description:
    "Snapshot, Blueprint, and Build for owner-led firms in Northwest Indiana and Chicagoland. The Security Check is its own door.",
  path: "/services"
});

const serviceNodes = offers.map((offer) => createOfferServiceNode(offer, "/services"));
const structuredData = createPageStructuredData({
  id: `${siteUrl}/services#webpage`,
  path: "/services",
  name: "Parkside Advisory Group Services",
  description: "Snapshot, Security Check, Blueprint, and Build.",
  breadcrumbItems: createPageBreadcrumbItems("Services", "/services"),
  mainEntity: offers.map((offer) => referenceNode(createOfferServiceId(offer, "/services"))),
  extraNodes: serviceNodes
});

export default function ServicesPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero cine-page-hero">
        <TradePhoto
          className="page-hero-photo"
          name="wrenches"
          alt="Wrenches and pliers hanging in a shop rack."
          width={1200}
          height={800}
          priority
        />
        <div className="page-hero-shade" aria-hidden="true" />
        <div className="container">
          <p className="eyebrow">Services</p>
          <h1 className="page-title">Three steps. <em>Stop at any one.</em></h1>
          <p className="lede">
            Snapshot is free. Blueprint $1,500. Build is quoted after. The Security Check is its own door.
          </p>
        </div>
      </section>
      <section className="section offer-section">
        <div className="container offer-ladder">
          {offers
            .filter((offer) => offer.id !== "security-check")
            .map((offer) => (
            <article className="card" id={offer.id} key={offer.id}>
              <h2>{offer.name}</h2>
              <p className="offer-fee">{offer.feeLabel}</p>
              <p>{offer.summary}</p>
              <p className="offer-best-for">{offer.bestFor}</p>
              <ul className="plain-list">
                {offer.outcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
              <Link className="atelier-text-link" href={offer.id === "build" ? "/intake" : offer.href}>
                {offer.id === "build" ? "Ask about Build" : `See ${offer.name}`}{" "}
                <span aria-hidden="true"><LineArrow /></span>
              </Link>
            </article>
          ))}
          {offers
            .filter((offer) => offer.id === "security-check")
            .map((offer) => (
              <article className="card" id={offer.id} key={offer.id}>
                <p className="eyebrow">A side door</p>
                <h2>{offer.name}</h2>
                <p className="offer-fee">{offer.feeLabel}</p>
                <p>{offer.summary}</p>
                <p className="offer-best-for">{offer.bestFor}</p>
                <ul className="plain-list">
                  {offer.outcomes.map((outcome) => (
                    <li key={outcome}>{outcome}</li>
                  ))}
                </ul>
                <Link className="atelier-text-link" href={offer.href}>
                  See {offer.name} <span aria-hidden="true"><LineArrow /></span>
                </Link>
              </article>
            ))}
        </div>
      </section>
      <section className="section section-follow">
        <div className="container">
          <p className="lede">Scope and price in writing before you pay.</p>
          <Link className="btn" href="/intake">
            {primaryCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
