from django.db import models
from django.conf import settings


class Perfil(models.Model):
    usuario = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='perfil'
    )

    matricula = models.CharField(
        max_length=20,
        blank=True
    )

    def __str__(self):
        return self.usuario.username
    