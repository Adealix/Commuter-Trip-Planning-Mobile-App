# MMITS Trip Planning App Context

## Working Title
Safer, Smarter Trip Planner for Metro Manila

## Goal
Build a simple smartphone prototype that helps commuters make better travel decisions in Metro Manila by showing which route, time, or travel option is likely to be better.

## Why This Problem Matters
Many commuters in the Philippines deal with:

- Heavy traffic and long travel times
- Unpredictable delays
- Confusing route choices
- Roadworks and sudden disruptions
- Flooding, weather, and other travel interruptions
- Limited trusted commuter information in one place

This makes trip planning a strong topic because it is practical, easy to understand, and aligned with the challenge themes.

## Target Users

- Daily commuters going to work or school
- Students who need to decide when to leave
- Occasional travelers within Metro Manila
- Drivers who want to avoid severe congestion

## Core App Idea
The app should help a user answer three simple questions:

1. When should I leave?
2. Which route is better?
3. What travel issues might affect my trip?

## Simple MVP Scope
The prototype should focus only on essential features.

### Main Features

- Enter origin and destination
- Show estimated travel time
- Show one or more route suggestions
- Show travel advisories such as heavy traffic, roadworks, or number coding reminders
- Save favorite trips
- Show a simple history of recent searches

### Optional Features

- Traffic severity indicator using simple colors
- Commute tips based on time of day
- Basic gamification such as points for checking travel advice before leaving

## Features to Avoid in the Prototype

To keep the project manageable for two people, avoid building:

- Full real-time traffic prediction engine
- Complex AI route optimization
- Large-scale citywide backend systems
- Live enforcement integrations
- Full public transport ticketing or booking

## Best Data Strategy
Since the challenge mentions selected datasets, the prototype can be designed to work with either mock data or limited available data during development.

Possible inputs:

- Basic road network or map data
- Sample travel time data
- Roadwork or incident records
- Traffic advisory data

### Best-Matching Challenge Data

The strongest fit for this app is to intentionally use at least one of these data types:

- Road Network Data (.shp) for map layers, route geometry, and corridor display
- Travel Time Data (.pdf, tabular) for route comparison and ETA estimates
- Traffic Violation Data (.pdf, tabular) for hotspot warnings and enforcement reminders
- Road Crash Data (.pdf, tabular) for safety risk alerts
- Road Construction Works from the road infrastructure concept for disruption notices
- Annual Average Daily Traffic Data (.pdf, tabular) for congestion-heavy road identification

If you want the prototype to feel more grounded, route planning plus travel-time comparison is the easiest and most defensible core. If you want extra value, layer in crash or violation warnings as secondary advisories.

## Mapping and Routing Options

Yes, there are publicly available, online, and free-to-use mapping and routing options suitable for a prototype, with some fair-use limits.

### Mapping

- OpenStreetMap is free and open data under an open license.
- Leaflet is a free, open-source JavaScript mapping library that can display maps on mobile-friendly web apps.

### Routing

- OSRM is an open-source routing engine built for OpenStreetMap data.
- Valhalla is another open-source routing engine that supports multi-modal routing and also has a public demo server.

For a student prototype, the safest path is to use OpenStreetMap plus Leaflet for the map and either a public demo routing service or simplified sample routing logic during the demo. If you rely on a public routing API, treat it as a prototype dependency, not the long-term production plan.

## How This Differs From Sakay.ph

Sakay.ph is already a strong Metro Manila commuting app, so your prototype should not try to copy it directly.

### What Sakay.ph Already Does Well

- Gives public transport directions across jeepneys, trains, buses, P2P, UV Express, and ferry options
- Helps users find commute routes and alternatives
- Shows travel-related guidance and fare-related information
- Focuses strongly on Metro Manila public transport navigation

### How Your Concept Can Be Different

- Focus on decision support before the trip, not only route instructions
- Highlight road disruptions, crash risk, or violation hotspots as part of the trip advice
- Use challenge datasets more visibly, especially travel time, road network, and traffic-related data
- Add a behavior-change angle, such as encouraging users to leave earlier, choose safer routes, or avoid high-risk corridors
- Keep the app simpler and more challenge-specific, rather than competing as a full public transport navigator

In short: Sakay.ph is mainly a commuting guide. Your app can be a smart trip decision tool that uses traffic and safety context to help people choose better travel behavior.

If real data access is limited at first, the app can still be demonstrated using sample records and realistic map screens.

## Recommended User Flow

1. User opens the app
2. User enters origin and destination
3. App shows the best route and estimated time
4. App flags possible problems on the route
5. User selects a route and saves it for later

## What Makes It Practical

- Easy for people to understand immediately
- Useful to many commuters, not just one niche group
- Can be explained clearly in a 5 to 7 minute presentation
- Can be prototyped without building a very large system

## Division of Work for Two People

### Person 1

- User interface design
- Screens and navigation
- Presentation flow

### Person 2

- Data structure and logic
- Route/advisory display rules
- Mock dataset preparation

## Suggested Prototype Screens

- Home screen
- Trip input screen
- Route result screen
- Advisory details screen
- Saved trips screen

## Strong Pitch Angle
The app helps commuters make smarter choices before leaving, reducing wasted time, stress, and unnecessary congestion.

## One-Sentence Problem Statement
Commuters in Metro Manila need a simple way to decide when and how to travel using clear route and traffic information.

## One-Sentence Solution Statement
A mobile trip planner that gives practical route advice, travel time estimates, and trip warnings in one easy app.

## Hypothetical App Flow and Expected Outputs

This section describes how the app is expected to work during a prototype demo.

### End-to-End User Flow

1. User opens the app and sees a simple trip planner.
2. User enters origin and destination and optionally sets departure time.
3. User taps Find My Trip.
4. App computes route options using map and travel-time data.
5. App returns route cards with ETA, congestion level, and advisories.
6. User taps one route to view detailed map and segment-level warnings.
7. User saves the selected route as a favorite trip.
8. App can send pre-trip reminders for saved routes.

### What Users Should See

#### 1. Home Screen

- Origin and destination fields
- Leave now or leave at options
- Quick actions for saved favorites
- Main call-to-action button: Find My Trip

#### 2. Route Results Screen

- Top recommendation summary
- Two to three route options in card format
- Each route card includes:
	- Estimated travel time
	- Distance
	- Congestion level (Low, Medium, High)
	- Advisory tags (Roadwork, Crash hotspot, Number coding)
- Compare routes action

#### 3. Route Detail Screen

- Map view of selected route
- Key delayed segments highlighted
- Advisory panel with route-specific warnings
- Short recommendation text such as:
	- Leave 20 minutes later for lower congestion
	- Route B is slightly longer but has fewer risk hotspots

#### 4. Saved Trips Screen

- Favorite routes
- Recent searches
- Optional notification toggles for route advisories

### What Users Should Do

1. Enter their trip details.
2. Review route options and advisories.
3. Select a route based on priorities (time, safety, reliability).
4. Save frequent routes.
5. Use reminders or advisory notifications before leaving.

### Expected App Outputs

#### 1. Primary Recommendation

- One suggested route based on chosen priority (fastest, balanced, safer)

#### 2. Alternative Options

- At least one backup route with clear tradeoff

#### 3. Time and Delay Information

- Estimated travel time
- Delay versus normal baseline (example: +18 minutes)

#### 4. Advisory Insights

- Roadwork notices
- Crash or violation hotspot markers
- Number coding reminders when relevant

#### 5. Behavioral Guidance

- Simple suggestion to improve decision-making before departure
- Example: Leaving at 7:40 AM may avoid heavier congestion at 8:00 AM

### Example User Scenario

1. A commuter plans a morning trip from Quezon City to Makati.
2. The app returns:
	 - Route A: 70 minutes, high congestion, one crash hotspot
	 - Route B: 78 minutes, medium congestion, fewer risk points
	 - Route C: 85 minutes, low congestion
3. The app recommends Route B as a balanced and safer option.
4. The commuter saves this route as Morning Commute.

### MVP Demo Success Criteria

1. User can create a trip plan in under 30 seconds.
2. App shows at least two route choices with clear differences.
3. App displays at least one meaningful advisory tied to challenge data.
4. User can save and reopen a trip.
5. Recommendation logic is understandable in one sentence.