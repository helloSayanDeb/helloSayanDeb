const POST_CARD_PROJECTION = `{
  "slug": slug.current,
  title,
  excerpt,
  publishedAt,
  updatedAt,
  "category": coalesce(category, "Engineering"),
  "tags": coalesce(tags, []),
  "featured": coalesce(featured, false),
  equationPreview,
  author {
    name,
    role
  },
  coverImage {
    alt,
    caption,
    "url": asset->url,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height
  },
  "ptCharCount": length(coalesce(pt::text(body), "")),
  "mdCharCount": length(coalesce(markdownBody, ""))
}`;

export const ALL_POSTS_QUERY = `*[
  _type == "post" &&
  defined(slug.current) &&
  !(_id in path("drafts.**"))
] | order(publishedAt desc) ${POST_CARD_PROJECTION}`;

export const LATEST_POSTS_QUERY = `*[
  _type == "post" &&
  defined(slug.current) &&
  !(_id in path("drafts.**"))
] | order(publishedAt desc)[0...$limit] ${POST_CARD_PROJECTION}`;

export const POST_BY_SLUG_QUERY = `*[
  _type == "post" &&
  slug.current == $slug &&
  !(_id in path("drafts.**"))
][0] {
  "slug": slug.current,
  title,
  excerpt,
  publishedAt,
  updatedAt,
  "category": coalesce(category, "Engineering"),
  "tags": coalesce(tags, []),
  "featured": coalesce(featured, false),
  equationPreview,
  author {
    name,
    role
  },
  coverImage {
    alt,
    caption,
    "url": asset->url,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height
  },
  markdownBody,
  body[] {
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{
        _id,
        url,
        metadata {
          dimensions {
            width,
            height
          }
        }
      }
    }
  }
}`;

export const POST_SLUGS_QUERY = `*[
  _type == "post" &&
  defined(slug.current) &&
  !(_id in path("drafts.**"))
].slug.current`;

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0] {
  currentlyExploring,
  recentlyShipped,
  updatedAt
}`;
