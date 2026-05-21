#!/bin/bash
# Script deploy Benedicta Design
# Ejecutar desde: /mnt/d/proyectos/benedicta design/benedicta-web

echo "🚀 Deploy Benedicta Design"
echo "=========================="

# 1. Push a GitHub
echo ""
echo "📤 Paso 1: Push a GitHub"
git checkout main
git push origin main
git checkout dev
git push origin dev

# 2. Verificar si Vercel CLI está instalado
if ! command -v vercel &> /dev/null
then
    echo ""
    echo "⚠️  Vercel CLI no está instalado"
    echo "Instalando..."
    npm i -g vercel
fi

# 3. Deploy
echo ""
echo "🌐 Paso 2: Deploy en Vercel"
echo "Cuando te pregunte, selecciona tu proyecto 'benedesign'"
vercel --prod

echo ""
echo "✅ Listo!"
echo "Tu sito debería estar online en breve."
