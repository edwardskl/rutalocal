# AWS: S3, EC2, staging y producción (Fases 8 y 9)

> ⚠️ **Antes de crear cualquier cosa:** Billing → **Budgets** → crea un presupuesto de 5 USD con alerta a tu correo.
> Usa la región `us-east-1` y quédate dentro de la capa gratuita (*free tier*).

## 1. Usuario IAM (nunca uses la cuenta raíz)

1. IAM → **Users → Create user** → `rutalocal-dev`.
2. Más abajo le daremos permisos solo sobre tu bucket (principio de **mínimo privilegio**).
3. **Security credentials → Create access key** → copia las llaves a `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` en tu `.env`.

## 2. Bucket S3 para las fotos

1. S3 → **Create bucket** → nombre único, ej. `rutalocal-fotos-tunombre`.
2. Desmarca *Block all public access* (las fotos de negocios son públicas) y confirma.
3. **Permissions → Bucket policy**, para que cualquiera pueda **ver** las fotos (no subirlas):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [{
       "Effect": "Allow",
       "Principal": "*",
       "Action": "s3:GetObject",
       "Resource": "arn:aws:s3:::rutalocal-fotos-tunombre/negocios/*"
     }]
   }
   ```
4. **Permissions → CORS**, para que el navegador pueda subir directo a S3:
   ```json
   [{
     "AllowedOrigins": ["http://localhost:5173", "https://staging.tudominio.com", "https://tudominio.com"],
     "AllowedMethods": ["PUT"],
     "AllowedHeaders": ["Content-Type"],
     "MaxAgeSeconds": 3000
   }]
   ```
5. Permiso para tu usuario IAM: **Add permissions → Create inline policy → JSON**:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [{
       "Effect": "Allow",
       "Action": ["s3:PutObject", "s3:GetObject"],
       "Resource": "arn:aws:s3:::rutalocal-fotos-tunombre/*"
     }]
   }
   ```
6. En `.env`: `S3_BUCKET=rutalocal-fotos-tunombre`. Sube una foto desde **Mis negocios**.

Para los respaldos crea otro bucket **privado**, por ejemplo `rutalocal-backups-tunombre`, con una *Lifecycle rule* que borre archivos de más de 30 días.

## 3. Servidores EC2

Repite esto dos veces: una para **staging** y otra para **production**.

1. EC2 → **Launch instance**:
   - Ubuntu Server 24.04, tipo `t3.micro` (free tier).
   - **Key pair:** crea una (`rutalocal.pem`) y guárdala bien. Es tu llave para entrar.
   - **Security group:** permite SSH (22) **solo desde tu IP**, y HTTP (80) y HTTPS (443) desde cualquier lugar.
   - Almacenamiento: 20 GB.
2. **IAM role** para la instancia, en lugar de poner llaves en el servidor: IAM → Roles → *EC2* → con los mismos permisos del bucket de fotos más `s3:PutObject` en el bucket de backups. Asígnalo en *Actions → Security → Modify IAM role*.
3. Una **Elastic IP** (gratis mientras esté asignada) para que la IP no cambie al reiniciar.
4. Apunta tu dominio a esa IP: un registro `A` para `staging.tudominio.com`. Si no tienes dominio, uno gratis como DuckDNS sirve para aprender.
5. Entra y prepara el servidor:
   ```bash
   ssh -i rutalocal.pem ubuntu@TU_IP
   curl -fsSL https://raw.githubusercontent.com/TU_USUARIO/rutalocal/main/scripts/setup-ec2.sh | REPO=https://github.com/TU_USUARIO/rutalocal.git bash
   ```
6. Sigue las instrucciones que imprime: `.env` con `NODE_ENV=production`, `DOMINIO`, `JWT_SECRET` nuevo, `POSTGRES_PASSWORD`, etc. Luego `./scripts/deploy.sh`.
7. `crontab -e` y pega lo de `scripts/crontab.example`.

Staging y producción **nunca** comparten base de datos, secretos ni bucket de backups.

## 4. Despliegue automático con GitHub Actions

En tu repositorio → **Settings**:

1. **Secrets and variables → Actions → Secrets:** `SSH_PRIVATE_KEY` = el contenido completo de `rutalocal.pem`.
2. **Variables:** `STAGING_HOST` = `staging.tudominio.com` y `PRODUCTION_HOST` = `tudominio.com`.
3. **Environments → New environment → `production`** → marca *Required reviewers* y ponte a ti.
4. **Branches → Add rule** para `main`: *Require a pull request* y *Require status checks* (`backend`, `frontend`, `c-tools`, `docker`).

Flujo final:

```
rama → Pull Request → CI en verde → revisión → merge a main → staging automático
                                                          ↓ pruebas en staging
                         git tag v1.0.0 && git push --tags → aprobación → producción
```
