from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Perfil
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import authenticate

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    matricula = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'password', 'is_active', 'is_staff', 'matricula',
        ]

    def to_representation(self, instance):
        perfil, created = Perfil.objects.get_or_create(usuario=instance)
        data = super().to_representation(instance)
        data['matricula'] = perfil.matricula
        return data

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        matricula = validated_data.pop('matricula', '')
        if not password:
            raise serializers.ValidationError({'password': 'La contraseña es obligatoria.'})
        user = User.objects.create_user(password=password, **validated_data)
        Perfil.objects.get_or_create(usuario=user, defaults={'matricula': matricula})
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        matricula = validated_data.pop('matricula', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        if matricula is not None:
            perfil, created = Perfil.objects.get_or_create(usuario=instance)
            perfil.matricula = matricula
            perfil.save()
        return instance


class RegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    matricula = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'matricula']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('Este correo ya está registrado.')
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        matricula = validated_data.pop('matricula', '')
        user = User.objects.create_user(password=password, **validated_data)
        Perfil.objects.get_or_create(usuario=user, defaults={'matricula': matricula})
        return user


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            raise AuthenticationFailed('Correo electrónico o contraseña incorrectos.')
        authenticated_user = authenticate(
            request=self.context.get('request'),
            username=user.username,
            password=password
        )
        if not authenticated_user or not authenticated_user.is_active:
            raise AuthenticationFailed('Correo electrónico o contraseña incorrectos.')
        refresh = self.get_token(authenticated_user)
        return {'refresh': str(refresh), 'access': str(refresh.access_token)}
