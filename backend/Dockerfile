# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY RoomBooking.Api/RoomBooking.Api.csproj RoomBooking.Api/
RUN dotnet restore RoomBooking.Api/RoomBooking.Api.csproj
COPY RoomBooking.Api/ RoomBooking.Api/
RUN dotnet publish RoomBooking.Api/RoomBooking.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "RoomBooking.Api.dll"]
