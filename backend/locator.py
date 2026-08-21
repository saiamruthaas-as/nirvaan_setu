import math
from typing import List, Dict, Any

MOCK_OFFICES = [
    {
        "id": "off-1",
        "name": "District Magistrate Office & Grievance Cell",
        "address": "Kavoor Cross Road, Mangaluru, Karnataka 575015",
        "lat": 12.9141,
        "lng": 74.8560,
        "department": "District Collectorate",
        "officer": "Shri Rajesh Kumar (Deputy Commissioner)",
        "phone": "+91 80 2234 5678",
        "hours": "09:00 AM - 05:30 PM (Mon-Sat)"
    },
    {
        "id": "off-2",
        "name": "Municipal Corporation Water Supply Division",
        "address": "MG Road, Sector 4, City Center, Karnataka 575001",
        "lat": 12.8700,
        "lng": 74.8800,
        "department": "Municipal Water Supply Board",
        "officer": "Er. Suresh Nair (Executive Engineer)",
        "phone": "+91 80 2211 4455",
        "hours": "08:30 AM - 04:30 PM"
    },
    {
        "id": "off-3",
        "name": "Public Works Department (PWD) Zonal Office",
        "address": "Industrial Suburb, Stage 2, Karnataka 575010",
        "lat": 12.9300,
        "lng": 74.8400,
        "department": "Public Works Department (PWD)",
        "officer": "Er. Vikram Singh (Chief Engineer)",
        "phone": "+91 80 2299 8811",
        "hours": "09:30 AM - 06:00 PM"
    }
]

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates distance between two lat/lon coordinates in Kilometers."""
    R = 6371.0  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2) + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * (math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def find_nearest_offices(lat: float, lng: float, department: str = None) -> List[Dict[str, Any]]:
    offices = []
    for off in MOCK_OFFICES:
        if department and department.lower() not in off["department"].lower():
            continue
        dist_km = calculate_haversine_distance(lat, lng, off["lat"], off["lng"])
        office_data = dict(off)
        office_data["distance_km"] = dist_km
        offices.append(office_data)
    
    offices.sort(key=lambda x: x["distance_km"])
    return offices
