# RentaEquipos

[English](README.en.md) · [Español](README.md)

Tool and equipment rental management. The **AlquilerEquipos** backend uses C#, ASP.NET Core 10, Entity Framework Core 10 and SQL Server.

## Interactive demo

[Explore equipment, availability, reservations, pickup and returns](https://nicolas-giron-rentaequipos-demo.nicogiron09.chatgpt.site/). The showcase uses fictional data and can reset its initial dataset.

![Rental availability and schedule in the demo frontend](AlquilerEquipos/frontend/docs/resumen-demo.png)

The React frontend is adapted to rentals. The React Native directory remains an inherited ComercioPedidos client and is not part of this adaptation.

## Features and boundaries

- Equipment CRUD with unique serial numbers; customer CRUD preserves reservation history.
- Date-based availability excludes maintenance and overlapping pending/active reservations.
- Transactional reservation creation locks the equipment to handle concurrent requests.
- Pending cancellation, pickup and return to Available or Maintenance.
- JWT authentication and Administrator, Operator and Read-only permissions.
- Pagination, reservation filters, Problem Details, JSON logs and liveness/database-readiness probes.
- Versioned migrations, locked dependencies and a validation workflow.

Total rental cost is an agreed amount entered by an operator. Automatic pricing, payment collection and late penalties are not implemented. Availability lookup is advisory; creation rechecks conflicts. Periods are half-open, allowing the next reservation to begin when the previous one ends.

## Personal Windows installation

The local mode uses the Windows account, SQL Server Express and a compiled frontend served by the API. It does not require Vite or OIDC for personal use on that PC, enable anonymous access or publish the service online.

```powershell
./scripts/Iniciar-Local.ps1 -OpenBrowser
./scripts/Estado-Local.ps1
```

Default address: `http://localhost:5280`. Startup is manual; `Abrir-RentaEquipos.cmd` and `Detener-RentaEquipos.cmd` are also available. Read [local operation and backups](USO-LOCAL.md) before using your own data.

## API development

Requirements: .NET 10 SDK 10.0.403+ and runtime 10.0.14+, SQL Server/LocalDB, and Python 3.10+ for HTTP checks. `global.json` selects the stable .NET 10 SDK.

From the repository root, with fictional data:

```powershell
dotnet restore AlquilerEquipos/backend/AlquilerEquipos.sln --locked-mode
dotnet tool restore
$env:ConnectionStrings__AlquilerEquipos = "Server=(localdb)\MSSQLLocalDB;Database=AlquilerEquiposDB;Integrated Security=True;TrustServerCertificate=True;"
dotnet ef database update --context AlquilerEquiposDbContext --project AlquilerEquipos/backend/AlquilerEquipos.Infrastructure --startup-project AlquilerEquipos/backend/AlquilerEquipos.API
$env:Authentication__AllowAnonymousDevelopment = "true"
dotnet run --project AlquilerEquipos/backend/AlquilerEquipos.API --launch-profile http
```

Swagger: `http://localhost:5272/swagger`. Anonymous access is an explicit Development option on loopback; do not expose it publicly or use real data. Follow [security configuration](SECURITY.md) for JWT. Migrations target **AlquilerEquiposDB**, not ComercioPedidos. API startup does not apply migrations automatically.

## Functional walkthrough

1. Create a customer: `POST /api/clientes`.
2. Create equipment: `POST /api/equipos`.
3. Query `GET /api/equipos/disponibles` with `fechaInicio` and `fechaFin`.
4. Create a reservation: `POST /api/reservas`.
5. During its reserved period, use `PATCH /api/reservas/{id}/activar` for pickup.
6. Return it with `PATCH /api/reservas/{id}/devolver`.

## Validation and structure

```powershell
./scripts/Validar-Backend.ps1
```

The script restores locked versions with NuGet audit, builds, verifies rules and runs HTTP checks. SQL integration is opt-in with `-Sql` and `ALQUILER_SQL_TEST_CONNECTION` against a dedicated test instance. See [test scopes](AlquilerEquipos/backend/PRUEBAS.md).

`AlquilerEquipos/backend/` contains API composition/security, Application entities/DTOs/contracts, Infrastructure EF/SQL services and tests. `AlquilerEquipos/frontend/` contains React/TypeScript; `scripts/` contains validation and SQL generation.

## Further documentation

- [Backend endpoints/configuration](AlquilerEquipos/backend/README.md)
- [Frontend, demo and authentication](AlquilerEquipos/frontend/README.md)
- [Security](SECURITY.md), [tests](AlquilerEquipos/backend/PRUEBAS.md) and [local verification](AlquilerEquipos/backend/VERIFICACION.md)
- [Infrastructure](AlquilerEquipos/backend/INFRAESTRUCTURA.md), [Windows operation](USO-LOCAL.md), [installation results](VERIFICACION-LOCAL.md) and [.NET 10 upgrade](MIGRACION-NET10.md)

Detailed guides retain their original language. A workflow or Docker image definition alone is not evidence of a validated deployment.

## Public demo and release verification

The public Sites showcase is built from `AlquilerEquipos/frontend` using `npm run build:demo`. It reproduces availability conflicts, half-open date intervals, equipment states, reservation cancellation, pickup and return with fictional browser data. SQL locking and JWT policies are verified separately against the backend; they do not run inside the static showcase.

The flat UI uses 1px borders, 6px corners, tabular figures and locally bundled fonts. Official 1440×1080 captures:

![Reservations and rental status](docs/screenshots/reservas.png)

![Equipment availability by date range](docs/screenshots/disponibilidad.png)

Validation: 47 backend rule checks, 58 HTTP checks, 29 SQL checks; 16 frontend unit tests and 29 Playwright tests, including responsive WCAG checks. The frontend CI also audits dependencies. The existing GitHub workflows validate source; publishing the public demo additionally requires synchronizing the Sites source, building the explicit demo mode and deploying that saved version. A GitHub push alone does not publish Sites.

```sh
cd AlquilerEquipos/frontend
npm ci
npm run lint
npm run test:unit
npm run build:demo
npx playwright install chromium
npm run test:e2e
# Regenerate official screenshots (PowerShell):
# $env:UPDATE_SCREENSHOTS='1'; npx playwright test tests/captures.spec.ts
```

## FinOps / Costos

[Default-safe external services, offline operation and hosting limits / Proveedores externos, ejecución offline y límites de hosting](FINOPS.md).


The current interface uses compact, flat 1px records, 6px corners and tabular amounts, with larger table headers and inventory metadata. Main frontend CI builds the explicit API-free demo and keeps a portable `renta-static-demo` artifact for one day. The existing Sites URL remains a separately published mirror; sync verified source and deploy its matching static archive. No provider credentials or backend are needed. See [FINOPS.md](FINOPS.md).
