from django.contrib.auth import get_user_model
from rest_framework import status, viewsets
from rest_framework.permissions import IsAdminUser, IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from zeep import Client
from zeep.exceptions import Error as ZeepError

from .serializers import (
    EmailTokenObtainPairSerializer,
    UserSerializer,
    RegistroSerializer,
)

User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('id')
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]


class MeAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class RegistroAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegistroSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {'message': 'Usuario registrado correctamente.', 'id': user.id},
            status=status.HTTP_201_CREATED
        )


class EmailTokenObtainPairView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer


class SoapCountryAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, code):
        try:
            client = Client(
                'http://webservices.oorsprong.org/websamples.countryinfo/CountryInfoService.wso?WSDL'
            )
            result = client.service.FullCountryInfo(code.upper())
            return Response({
                'codigo': code.upper(),
                'nombre': result.sName,
                'capital': result.sCapitalCity,
                'moneda': result.sCurrencyISOCode,
                'telefono': result.sPhoneCode,
            })
        except ZeepError as error:
            return Response(
                {'error': 'No fue posible consultar el servicio SOAP.', 'detail': str(error)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception:
            return Response(
                {'error': 'Error al conectar con el servicio SOAP.'},
                status=status.HTTP_502_BAD_GATEWAY
            )
