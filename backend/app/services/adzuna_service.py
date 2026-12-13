
import os
import time
import requests

from dotenv import load_dotenv

# ============================================
# LOAD ENVIRONMENT VARIABLES
# ============================================

load_dotenv()

ADZUNA_APP_ID = os.getenv("ADZUNA_APP_ID")
ADZUNA_APP_KEY = os.getenv("ADZUNA_APP_KEY")


# ============================================
# SEARCH JOBS USING ADZUNA API
# ============================================

def search_jobs(
    keyword="Python",
    location="all",
    country="in",
    page=1,
    results_per_page=10
):
    """
    Fetch live IT job listings from Adzuna.

    Supports:
    1. All India job searches
    2. Individual Indian city searches
    3. Pagination
    4. Automatic retries
    5. API error handling

    Parameters:
        keyword (str): Job role, e.g. Python Developer
        location (str): 'all' for nationwide search or a city
        country (str): Adzuna country code (India = 'in')
        page (int): Page number
        results_per_page (int): Number of results per page

    Returns:
        dict: Adzuna API response
    """

    # ========================================
    # 1. CHECK API CREDENTIALS
    # ========================================

    if not ADZUNA_APP_ID or not ADZUNA_APP_KEY:
        raise ValueError(
            "Adzuna API credentials are missing. "
            "Please check your .env file."
        )

    # ========================================
    # 2. VALIDATE INPUTS
    # ========================================

    if not isinstance(keyword, str) or not keyword.strip():
        raise ValueError("Job keyword cannot be empty.")

    if location is not None and not isinstance(location, str):
        raise ValueError("Location must be a string.")

    if not isinstance(country, str) or not country.strip():
        raise ValueError("Country code cannot be empty.")

    if not isinstance(page, int) or isinstance(page, bool) or page < 1:
        raise ValueError("Page number must be a positive integer.")

    if (
        not isinstance(results_per_page, int)
        or isinstance(results_per_page, bool)
        or not 1 <= results_per_page <= 50
    ):
        raise ValueError(
            "Results per page must be between 1 and 50."
        )

    keyword = keyword.strip()
    country = country.strip().lower()

    # ========================================
    # 3. BUILD ADZUNA API URL
    # ========================================

    url = (
        f"https://api.adzuna.com/v1/api/jobs/"
        f"{country}/search/{page}"
    )

    # ========================================
    # 4. PREPARE API PARAMETERS
    # ========================================

    params = {
        "app_id": ADZUNA_APP_ID,
        "app_key": ADZUNA_APP_KEY,
        "what": keyword,
        "results_per_page": results_per_page,
        "content-type": "application/json"
    }

    # ========================================
    # 5. HANDLE ALL INDIA AND CITY SEARCH
    # ========================================

    selected_location = (location or "").strip()

    all_india_values = (
    "",
    "all",
    "all india",
    "all locations",
    "india"
)

    if selected_location.lower() in all_india_values:

        # Nationwide search:
        # Do not send the 'where' parameter.
        print(f"Searching for '{keyword}' across India.")

    else:

        # City-specific search.
        params["where"] = selected_location

        print(
            f"Searching for '{keyword}' in "
            f"{selected_location}."
        )

    # ========================================
    # 6. RETRY CONFIGURATION
    # ========================================

    retry_status_codes = (
        429,
        500,
        502,
        503,
        504
    )

    max_attempts = 3

    # ========================================
    # 7. FETCH JOBS FROM ADZUNA
    # ========================================

    for attempt in range(max_attempts):

        try:

            response = requests.get(
                url,
                params=params,
                timeout=30
            )

            # Handle temporary API failures.
            if response.status_code in retry_status_codes:

                if attempt < max_attempts - 1:

                    wait_time = 2 ** attempt

                    print(
                        f"Adzuna API returned "
                        f"{response.status_code}. "
                        f"Retrying in {wait_time} seconds..."
                    )

                    time.sleep(wait_time)
                    continue

                raise Exception(
                    f"Adzuna API unavailable after "
                    f"{max_attempts} attempts. "
                    f"HTTP {response.status_code}"
                )

            # Handle other HTTP errors.
            response.raise_for_status()

            # Parse JSON response.
            data = response.json()

            if not isinstance(data, dict):

                raise ValueError(
                    "Unexpected Adzuna response format."
                )

            # Return successful response.
            return data

        # ====================================
        # TIMEOUT ERROR
        # ====================================

        except requests.exceptions.Timeout:

            if attempt < max_attempts - 1:

                wait_time = 2 ** attempt

                print(
                    f"Adzuna request timed out. "
                    f"Retrying in {wait_time} seconds..."
                )

                time.sleep(wait_time)
                continue

            raise Exception(
                "Adzuna API request timed out "
                "after multiple attempts."
            )

        # ====================================
        # HTTP ERROR
        # ====================================

        except requests.exceptions.HTTPError as error:

            raise Exception(
                f"Adzuna API HTTP error: {error}"
            )

        # ====================================
        # CONNECTION ERROR
        # ====================================

        except requests.exceptions.ConnectionError:

            if attempt < max_attempts - 1:

                wait_time = 2 ** attempt

                print(
                    f"Connection failed. "
                    f"Retrying in {wait_time} seconds..."
                )

                time.sleep(wait_time)
                continue

            raise Exception(
                "Unable to connect to Adzuna API. "
                "Check your internet connection."
            )

        # ====================================
        # OTHER REQUEST ERRORS
        # ====================================

        except requests.exceptions.RequestException as error:

            if attempt < max_attempts - 1:

                time.sleep(2 ** attempt)
                continue

            raise Exception(
                f"Unable to fetch jobs from Adzuna: {error}"
            )

        # ====================================
        # INVALID JSON RESPONSE
        # ====================================

        except ValueError as error:

            raise Exception(
                f"Adzuna returned invalid data: {error}"
            )

    raise Exception(
        "Unable to fetch jobs from Adzuna."
    )
