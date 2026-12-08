# MIPedia

**Share · Store · Edit · Create**  
*Your Creative Hub.*

MIPedia is a media workspace for the Scientific Association of Industrial Management, Faculty of Management, University of Tehran. It is designed to manage the complete media workflow:

**Capture → Upload → Review → Edit → Publish → Archive**

The immediate product goal is reliable delivery of original photos and videos from mobile contributors to the editorial team, including over unstable connections.

## Product identity

- **Brand:** MIPedia
- **Tagline:** Share · Store · Edit · Create
- **Persian slogan:** از ایده تا انتشار، همراه تیم رسانه
- **Visual identity:** the supplied blue 3D filmstrip “M” incorporating Milad Tower. Do not replace it with a generic geometric mark.
- **Visual language:** cinematic navy, University-inspired blues, electric-blue accents, restrained glass surfaces, Persian RTL and responsive layouts.

The project has an independent identity. Use of official University of Tehran insignia or endorsement requires appropriate permission.

## Product modules

| Module | Responsibility |
|---|---|
| Spaces | Event and production workspaces |
| Cloud | Private media storage and folders |
| Upload | Resumable mobile and desktop uploads |
| Review | Media inspection, selection and comments |
| Archive | Searchable media history |
| Team | Roles, contributors and collaboration |
| Studio | Future desktop editing environment |

## Current repository status

This repository is being initialized. The **MIPedia 0.2.0-alpha** source bundle has been prepared separately for this conversation, but the complete source archive has **not yet been committed to this GitHub repository**. Do not treat this documentation commit as a complete software release.

See [PROJECT_STATUS.md](PROJECT_STATUS.md), [QAAB-REVIEW.md](docs/QAAB-REVIEW.md), [ARCHITECTURE.md](docs/ARCHITECTURE.md), [ROADMAP.md](docs/ROADMAP.md), [SECURITY.md](SECURITY.md), and [CONTRIBUTING.md](CONTRIBUTING.md).

## Architecture direction

The first deployment target is self-hosted for reliable access from the team's Iranian mobile networks:

- Node.js and Express application
- TUS resumable upload protocol
- SQLite for the single-node alpha
- Private persistent disk storage
- PWA uploader for mobile contributors
- Desktop-first editorial workspace

Storage and database adapters should remain replaceable so PostgreSQL and S3-compatible object storage can be introduced later. The initial local-disk deployment is single-node and must not be scaled across replicas without shared storage and coordinated session state.

## Important limitations

- The alpha is not yet a production-hardened multi-tenant service.
- A full member account and fine-grained RBAC system remains future work.
- Full thumbnail/proxy processing and a real nonlinear video editor are not included as completed features.
- End-to-end upload tests must be run in an environment where dependencies can be installed and real network interruptions can be simulated.
- Do not store production credentials or private association media in this repository.

## Development

The exact setup commands and environment variables are documented in the alpha source bundle's README and `.env.example`. Before deploying, review the security checklist and run the complete test suite.

## License and upstream notices

The source bundle was derived from the Qaab 0.1.0 project, whose package declares AGPL-3.0-only. The upstream notice and dependency/asset license audit must be reviewed before a public source release is considered legally complete. See [UPSTREAM-NOTICES.md](UPSTREAM-NOTICES.md).

---
MIPedia · Media Workspace · Industrial Management Faculty · University of Tehran
